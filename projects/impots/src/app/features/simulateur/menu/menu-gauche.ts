import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SimulateurNavigation } from '../simulateur.navigation';

/** Left menu: the links to the parts of the current step. */
@Component({
  selector: 'menu-gauche',
  templateUrl: './menu-gauche.html',
  preserveWhitespaces: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuGauche {
  protected readonly nav = inject(SimulateurNavigation);
}
