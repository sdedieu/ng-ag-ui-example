import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Chat, ChatWorkingComponent } from 'ag-ui-chat';
import { MenuGauche } from './features/simulateur/menu/menu-gauche';
import { MsgBox } from './shared/ui/msg-box/msg-box';

/** Same frame as the official page: a fixed menu on the left, the step on the right, and the assistant on demand. */
@Component({
  selector: 'app-root',
  imports: [MenuGauche, MsgBox, RouterOutlet, Chat, ChatWorkingComponent],
  template: `
    <h1>
      <span class="pos-absolute-left-10000">Calcul de l'imp&#244;t 2027 sur les revenus 2026 mod&#232;le complet</span>
    </h1>
    <div id="menugauche"><menu-gauche /></div>
    <div id="menudroite" [class.chat-open]="chatOpen()"><router-outlet /></div>
    <msg-box />
    <chat-working />
    <button
      type="button"
      class="fixed right-4 bottom-4 z-10 rounded-md bg-[#1F5082] px-4 py-2 text-white shadow-md"
      [style.right]="chatOpen() ? '28rem' : null"
      aria-controls="assistant"
      [attr.aria-expanded]="chatOpen()"
      (click)="chatOpen.set(!chatOpen())"
    >
      {{ chatOpen() ? "Fermer l'assistant" : 'Assistant' }}
    </button>
    @if (chatOpen()) {
      <aside id="assistant" class="fixed inset-y-0 right-0 w-[27rem] border-l border-gray-300 bg-gray-100" aria-label="Assistant">
        <chat />
      </aside>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly chatOpen = signal(false);
}
