import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from '../ui/button';
import { ChatDictation } from './chat-dictation';

@Component({
  selector: 'chat-input',
  host: {
    class:
      'flex flex-col shrink-0 p-0 m-4 justify-between items-center border-1 rounded-md border-gray-300 bg-white',
  },
  imports: [FormsModule, Button, ChatDictation],
  styles: `
    .interim {
      animation: fade-in 200ms ease both;
    }
    @keyframes fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @media (prefers-reduced-motion: reduce) {
      .interim { animation: none; }
    }
  `,
  template: `
    <textarea
      class="focus:outline-none flex-1 p-4 resize-none field-sizing-content w-96 max-h-[7lh] overflow-y-auto"
      [(ngModel)]="inputValue"
      (keyup.enter)="submitMessage()"
      aria-label="Chat message"
      [placeholder]="dictation.listening() ? 'Listening…' : 'Type your message...'"
    ></textarea>
    @if (dictation.listening() && dictation.interimTranscript()) {
      <p class="interim w-full px-4 text-sm text-gray-400 truncate">{{ dictation.interimTranscript() }}</p>
    }
    @if (dictation.speechError()) {
      <p role="alert" class="w-full px-4 text-sm text-red-700">{{ dictation.speechError() }}</p>
    }
    <div class="flex justify-end items-center gap-2 w-full px-4 pb-4 pt-2">
      <chat-dictation #dictation [disabled]="loading()" (transcribed)="appendTranscript($event)" />
      @if (loading()) {
        <button (click)="cancelAction()" color="secondary">
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
            class="size-4"
          >
            <rect
              width="18"
              height="18"
              x="3"
              y="3"
              stroke="currentColor"
              stroke-linejoin="round"
              stroke-width="2"
              rx="1"
            />
          </svg>
        </button>
      } @else {
        <button
          (click)="submitMessage()"
          color="primary"
          aria-label="Send message"
          [disabled]="!trimedInputValue() || loading() || dictation.listening()"
        >
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="size-4"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18"
            />
          </svg>
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatInput {
  private readonly dictation = viewChild.required(ChatDictation);

  readonly inputValue = model.required<string>();
  readonly trimedInputValue = computed(() => this.inputValue()?.trim());
  readonly loading = input<boolean>(false);

  readonly onInputSent = output<string>();
  readonly onCancelSent = output<void>();

  appendTranscript(transcript: string): void {
    this.inputValue.update((value) => [value.trimEnd(), transcript].filter(Boolean).join(' '));
  }

  submitMessage() {
    if (this.loading() || this.dictation().listening()) return;
    const content = this.trimedInputValue();
    if (content) {
      this.onInputSent.emit(content);
      this.inputValue.set('');
    }
  }

  cancelAction() {
    this.onCancelSent.emit();
  }
}
