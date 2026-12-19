import { Injectable, signal } from '@angular/core';
import { Context } from '@ag-ui/client';

// One entry of RunAgentInput.context. The app owns the wording; the lib only transports it.
export interface ChatContext {
  description: string;
  // Read at every run, so it can depend on signals or the current time.
  value: () => unknown;
}

@Injectable()
export class ChatContextService {
  private readonly contexts = signal<ChatContext[]>([]);

  register(context: ChatContext): void {
    this.contexts.update((contexts) => [...contexts, context]);
  }

  read(): Context[] {
    return this.contexts().map(({ description, value }) => {
      const current = value();
      return { description, value: typeof current === 'string' ? current : JSON.stringify(current) };
    });
  }
}
