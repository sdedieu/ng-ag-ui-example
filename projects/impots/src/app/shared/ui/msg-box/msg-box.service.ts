import { Injectable, signal } from '@angular/core';

/** The "Informations" message box of the official simulator (alerte() in calc.js). */
@Injectable({ providedIn: 'root' })
export class MsgBoxService {
  private readonly _message = signal<string | null>(null);
  private _focusSelector: string | null = null;

  readonly message = this._message.asReadonly();

  open(message: string, focusSelector: string | null = null): void {
    this._focusSelector = focusSelector;
    this._message.set(message);
  }

  close(): void {
    this._message.set(null);
    if (this._focusSelector) {
      document.querySelector<HTMLElement>(this._focusSelector)?.focus();
    }
  }
}
