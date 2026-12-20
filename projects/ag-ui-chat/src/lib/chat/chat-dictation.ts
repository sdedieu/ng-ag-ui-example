/// <reference types="dom-speech-recognition" />
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';

const speechErrors: Record<string, string> = {
  'not-allowed': 'Microphone access was denied. Allow it in your browser settings and try again.',
  'service-not-allowed': 'Speech recognition is not available in this browser. You can still type your message.',
  'audio-capture': 'No microphone is available. Check your microphone connection and try again.',
  'no-speech': 'No speech was detected. Please try again.',
  network: 'Speech recognition could not connect. Check your connection and try again.',
  'language-not-supported': 'Your browser does not support dictation in this language.',
};

/** Number of bars drawn in the dictation waveform. */
const WAVE_BARS = 28;
/** Duration of the closing animation, kept in sync with the CSS below. */
const CLOSE_MS = 260;

type DictationPhase = 'idle' | 'listening' | 'closing';

/**
 * Mic button that turns into a live waveform while the browser transcribes speech.
 * Emits each final transcript through `transcribed`; the in-progress text and errors are
 * exposed as signals so the host can show them where it wants.
 */
@Component({
  selector: 'chat-dictation',
  host: {
    '[class.open]': "phase() !== 'idle'",
    '[class.closing]': "phase() === 'closing'",
  },
  styles: `
    :host {
      flex: none;
      display: flex;
      align-items: center;
      height: 2.125rem;
      border-radius: 9999px;
      overflow: hidden;
      transition:
        width 260ms cubic-bezier(0.2, 0.8, 0.2, 1),
        background-color 200ms ease;
      width: 2.125rem;
    }
    :host(.open) {
      width: 12.5rem;
      background-color: rgb(243 244 246);
    }
    :host(.closing) {
      width: 2.125rem;
      background-color: transparent;
    }
    .mic {
      flex: none;
      display: grid;
      place-items: center;
      width: 2.125rem;
      height: 2.125rem;
      border-radius: 9999px;
      color: rgb(75 85 99);
      transition: background-color 150ms ease, color 150ms ease;
    }
    .mic:hover:not(:disabled) {
      background-color: rgb(243 244 246);
      color: rgb(17 24 39);
    }
    .mic:disabled {
      color: rgb(209 213 219);
      cursor: not-allowed;
    }
    .wave {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2px;
      height: 100%;
      padding-left: 0.75rem;
      animation: wave-in 260ms ease both;
    }
    :host(.closing) .wave {
      animation: wave-out 200ms ease both;
    }
    .bar {
      width: 2px;
      min-height: 2px;
      border-radius: 9999px;
      background-color: rgb(17 24 39);
      transition: height 90ms linear;
    }
    :host(.closing) .bar {
      height: 2px !important;
      transition-duration: 180ms;
    }
    /* No live audio level: let the bars breathe on their own. */
    .wave.idle-levels .bar {
      height: 2px;
      animation: breathe 1.1s ease-in-out infinite;
    }
    .stop {
      flex: none;
      display: grid;
      place-items: center;
      width: 1.625rem;
      height: 1.625rem;
      margin: 0 0.25rem 0 0.5rem;
      border-radius: 9999px;
      background-color: rgb(17 24 39);
      color: white;
      animation: stop-in 220ms 60ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
    .stop:hover {
      background-color: rgb(55 65 81);
    }
    :host(.closing) .stop {
      animation: stop-out 160ms ease both;
    }
    @keyframes wave-in {
      from { opacity: 0; transform: scaleX(0.6); }
      to { opacity: 1; transform: scaleX(1); }
    }
    @keyframes wave-out {
      to { opacity: 0; transform: scaleX(0.6); }
    }
    @keyframes stop-in {
      from { opacity: 0; transform: scale(0.4); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes stop-out {
      to { opacity: 0; transform: scale(0.4); }
    }
    @keyframes breathe {
      0%, 100% { height: 2px; }
      50% { height: 10px; }
    }
    @media (prefers-reduced-motion: reduce) {
      :host, .bar { transition: none; }
      .wave, .stop, .wave.idle-levels .bar { animation: none; }
    }
  `,
  template: `
    <span class="sr-only" role="status">{{ listening() ? 'Dictation started' : '' }}</span>
    @if (phase() === 'idle') {
      <button
        type="button"
        class="mic"
        [disabled]="!speechSupported || disabled()"
        [attr.aria-label]="speechSupported ? 'Dictate a message' : 'Dictation unavailable in this browser'"
        [title]="speechSupported ? 'Dictate' : 'Speech recognition is not supported in this browser'"
        (click)="toggleDictation()"
        data-test="chat-dictation"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
          stroke-linecap="round" stroke-linejoin="round" class="size-[18px]">
          <rect x="9" y="2.5" width="6" height="12" rx="3" />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
        </svg>
      </button>
    } @else {
      <div class="wave" [class.idle-levels]="!hasLevels()" aria-hidden="true">
        @for (level of levels(); track $index) {
          <span class="bar" [style.height.px]="2 + level * 18" [style.animation-delay.ms]="$index * 40"></span>
        }
      </div>
      <button
        type="button"
        class="stop"
        aria-label="Stop dictation"
        title="Stop dictation"
        (click)="toggleDictation()"
        data-test="chat-dictation"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" class="size-2.5" fill="currentColor">
          <rect x="4" y="4" width="16" height="16" rx="3" />
        </svg>
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatDictation {
  private readonly speechRecognition = typeof window === 'undefined'
    ? undefined : window.SpeechRecognition ?? window.webkitSpeechRecognition;
  private recognition?: SpeechRecognition;
  private readonly document = inject(DOCUMENT);
  private meter?: { stream: MediaStream; context: AudioContext; frame: number };
  private closeTimer?: ReturnType<typeof setTimeout>;

  /** Prevents starting a new dictation (an ongoing one can still be stopped). */
  readonly disabled = input(false);
  /** A final piece of transcript, ready to be appended to the message. */
  readonly transcribed = output<string>();

  readonly speechSupported = !!this.speechRecognition;
  readonly phase = signal<DictationPhase>('idle');
  readonly listening = computed(() => this.phase() === 'listening');
  readonly levels = signal<number[]>(Array(WAVE_BARS).fill(0));
  readonly hasLevels = signal(false);
  readonly interimTranscript = signal('');
  readonly speechError = signal('');

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.recognition?.abort();
      this.recognition = undefined;
      this.stopMeter();
      clearTimeout(this.closeTimer);
    });
  }

  toggleDictation(): void {
    if (this.recognition) {
      this.recognition.stop();
      this.close();
      return;
    }
    if (!this.speechRecognition || this.disabled()) return;

    const recognition = this.recognition = new this.speechRecognition();
    // The page language (<html lang>) is what the app chose to display; the browser's UI language is only a fallback.
    recognition.lang = this.document.documentElement.lang || navigator.language;
    recognition.continuous = true;
    recognition.interimResults = true;
    this.speechError.set('');
    this.interimTranscript.set('');

    recognition.onresult = ({ results, resultIndex }) => {
      if (this.recognition !== recognition) return;
      let interim = '';
      for (let index = 0; index < results.length; index++) {
        const result = results[index];
        const transcript = result[0].transcript.trim();
        if (result.isFinal && index >= resultIndex) {
          if (transcript) this.transcribed.emit(transcript);
        } else if (!result.isFinal) {
          interim += transcript + ' ';
        }
      }
      this.interimTranscript.set(interim.trim());
    };
    recognition.onerror = ({ error }) => {
      if (this.recognition !== recognition || error === 'aborted') return;
      this.speechError.set(speechErrors[error] ?? 'Dictation failed. Please try again or type your message.');
    };
    recognition.onend = () => {
      if (this.recognition !== recognition) return;
      this.recognition = undefined;
      this.close();
    };

    try {
      recognition.start();
      clearTimeout(this.closeTimer);
      this.phase.set('listening');
      void this.startMeter();
    } catch {
      this.recognition = undefined;
      this.speechError.set('Could not start dictation. Please try again.');
    }
  }

  /** Plays the closing animation, then returns to the plain mic button. */
  private close(): void {
    this.stopMeter();
    this.interimTranscript.set('');
    if (this.phase() !== 'listening') return;
    this.phase.set('closing');
    this.closeTimer = setTimeout(() => this.phase.set('idle'), CLOSE_MS);
  }

  /** Reads the microphone level to drive the waveform. Optional: bars breathe when unavailable. */
  private async startMeter(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia || typeof AudioContext === 'undefined') return;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      return;
    }
    if (!this.listening() || this.meter) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.6;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    const history: number[] = Array(WAVE_BARS).fill(0);
    let tick = 0;

    const draw = () => {
      if (!this.meter) return;
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
      const level = Math.min(1, Math.sqrt(sum / samples.length) * 5);
      // Scroll the waveform from right to left, a new bar every other frame.
      if (++tick % 2 === 0) {
        history.shift();
        history.push(level);
        this.levels.set([...history]);
      }
      this.meter.frame = requestAnimationFrame(draw);
    };
    this.meter = { stream, context, frame: requestAnimationFrame(draw) };
    this.hasLevels.set(true);
  }

  private stopMeter(): void {
    if (this.meter) {
      cancelAnimationFrame(this.meter.frame);
      this.meter.stream.getTracks().forEach((track) => track.stop());
      void this.meter.context.close();
      this.meter = undefined;
    }
    this.hasLevels.set(false);
    this.levels.set(Array(WAVE_BARS).fill(0));
  }
}
