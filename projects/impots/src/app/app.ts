import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MenuGauche } from './features/simulateur/menu/menu-gauche';
import { MsgBox } from './shared/ui/msg-box/msg-box';

/** Same frame as the official page: a fixed menu on the left, the step on the right. */
@Component({
  selector: 'app-root',
  imports: [MenuGauche, MsgBox, RouterOutlet],
  template: `
    <h1>
      <span class="pos-absolute-left-10000">Calcul de l'imp&#244;t 2027 sur les revenus 2026 mod&#232;le complet</span>
    </h1>
    <div id="menugauche"><menu-gauche /></div>
    <div id="menudroite"><router-outlet /></div>
    <msg-box />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
