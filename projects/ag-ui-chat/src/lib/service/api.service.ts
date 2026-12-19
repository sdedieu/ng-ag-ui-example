import { inject, Injectable } from '@angular/core';
import { BaseEvent, RunAgentInput } from '@ag-ui/client';
import { Subject } from 'rxjs';
import { UserMessage } from '../models/message';
import { generateUUID } from '../models/uuid';
import { CHAT_SOCKET } from './chat-socket';
// optional frontend tool support.
import { ToolService } from './tool.service';
// optional shared state support.
import { ChatStateService } from './chat-state.service';
// optional app-provided context.
import { ChatContextService } from './context.service';

export { CHAT_SOCKET } from './chat-socket';

@Injectable()
export class ApiService {
  private readonly socket = inject(CHAT_SOCKET);
  private readonly threadId = generateUUID();
  private readonly events = new Subject<BaseEvent>();
  readonly events$ = this.events.asObservable();

  // Remove these optional integrations when teaching lesson 1.
  private readonly tools = inject(ToolService, { optional: true });
  private readonly state = inject(ChatStateService, { optional: true });
  private readonly context = inject(ChatContextService, { optional: true });

  constructor() {
    this.socket.on('event', (event: BaseEvent, acknowledge?: (result: unknown) => void) => {
      this.state?.handleEvent(event);
      this.tools?.handleEvent(event, acknowledge);
      this.events.next(event);
    });
  }

  sendMessage(message: UserMessage): void {
    const state = this.state?.prepareRun();
    const input: RunAgentInput = {
      threadId: this.threadId,
      runId: generateUUID(),
      messages: [{ id: message.messageId, role: 'user', content: message.content() }],
      context: this.context?.read() ?? [],
      tools: this.tools?.definitions() ?? [],
      state: state?.state ?? {},
      forwardedProps: {
        stateRevision: state?.stateRevision,
      },
    };
    this.socket.emit('run-agent', input);
  }

  cancelMessage(): void {
    this.socket.emit('chat-cancel-message');
  }
}
