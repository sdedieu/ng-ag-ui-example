import { EventType, RunAgentInputSchema } from '@ag-ui/client';
import { OpenAI } from 'openai';
import type { Socket } from 'socket.io';
import { getAgentInstructions } from './agent-context';
import {
  Response,
  ResponseCreateParamsStreaming,
} from 'openai/resources/responses/responses';
import { randomUUID } from 'crypto';
import type { ResponseInput } from 'openai/resources/responses/responses';
import type { connectTools } from './tools';
import type { connectSharedState } from './shared-state';

export interface AgentStep {
  response: Response;
  messageId: string;
  stateRevision?: number;
}

const openai = new OpenAI({ apiKey: process.env['OPENAI_API_KEY'] });

export async function streamResponse(
  socket: Socket,
  request: ResponseCreateParamsStreaming,
): Promise<AgentStep> {
  const stream = await openai.responses.create(request);
  const messageId = randomUUID();
  let hasText = false;

  for await (const event of stream) {
    switch (event.type) {
      case 'response.output_text.delta':
        if (!event.delta) break;
        if (!hasText) console.log('📨 Agent:', event.delta);
        hasText = true;
        socket.emit('event', {
          type: EventType.TEXT_MESSAGE_CHUNK,
          messageId,
          delta: event.delta,
        });
        break;
      case 'response.completed':
        if (hasText)
          socket.emit('event', { type: EventType.TEXT_MESSAGE_END, messageId });
        return { response: event.response, messageId };
      case 'response.failed':
        throw new Error(
          event.response.error?.message ?? 'Agent response failed',
        );
      case 'response.incomplete':
        throw new Error(
          `Agent response incomplete: ${event.response.incomplete_details?.reason}`,
        );
      case 'error':
        throw new Error(event.message);
    }
  }
  throw new Error('Agent stream ended before completion');
}

interface ChatFeatures {
  tools?: ReturnType<typeof connectTools>;
  state?: ReturnType<typeof connectSharedState>;
}

// Lesson 1 owns run boundaries, text streaming, and conversation continuity.
export function connectChat(socket: Socket, features: ChatFeatures = {}) {
  let threadId: string | undefined;
  let lastResponseId: string | undefined;
  let conversationQueue = Promise.resolve();

  socket.on('run-agent', (request: unknown) => {
    conversationQueue = conversationQueue.then(async () => {
      try {
        const input = RunAgentInputSchema.parse(request);
        const message = input.messages[0];
        if (threadId && threadId !== input.threadId) throw new Error('Unexpected conversation thread');
        if (input.messages.length !== 1 || message.role !== 'user' || typeof message.content !== 'string') {
          throw new Error('Expected one new user message');
        }
        features.tools?.validate(input);
        features.state?.accept(input.state, input.forwardedProps?.stateRevision);
        threadId = input.threadId;
        socket.emit('event', { type: EventType.RUN_STARTED, threadId: input.threadId, runId: input.runId });
        console.log('📩 User:', message.content);

        const respond = async (messages: ResponseInput, previousResponseId?: string) => {
          // refresh form context before every model step.
          const state = features.state;
          const stateRevision = state?.revision;
          const context: ResponseInput = [
            ...(input.context.length
              ? [{ role: 'user' as const, content: JSON.stringify({ applicationContext: input.context }) }] : []),
            ...(state ? [{ role: 'user' as const, content: JSON.stringify({ frontendState: state.state }) }] : []),
          ];
          const step = await streamResponse(socket, {
            model: 'gpt-5.4-mini',
            instructions: getAgentInstructions({
              tools: !!features.tools,
              state: !!state,
              context: input.context.length > 0,
            }) + (features.tools?.instructions ?? ''),
            input: [...context, ...messages],
            previous_response_id: previousResponseId,
            store: true,
            stream: true,
            ...features.tools?.requestOptions(input),
          });
          return { ...step, stateRevision };
        };

        let step: AgentStep = await respond([{ role: 'user', content: message.content }], lastResponseId);
        // continue the same run until frontend tools finish.
        if (features.tools) step = await features.tools.continueRun(step, respond);
        lastResponseId = step.response.id;
        const finished = { type: EventType.RUN_FINISHED, threadId: input.threadId, runId: input.runId };
        console.log('📨 Agent:', finished);
        socket.emit('event', finished);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Agent run failed';
        socket.emit('event', { type: EventType.RUN_ERROR, message });
      }
    });
    return conversationQueue;
  });
}
