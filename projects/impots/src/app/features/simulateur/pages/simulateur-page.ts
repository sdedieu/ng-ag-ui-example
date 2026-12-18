import { computed, Directive, inject } from '@angular/core';
import { SimulateurNavigation } from '../simulateur.navigation';
import { SimulateurStateService } from '../simulateur.state';

/** What every generated step template uses: the signal form and the navigation. */
@Directive()
export abstract class SimulateurPage {
  protected readonly form = inject(SimulateurStateService).simulateurForm;
  protected readonly nav = inject(SimulateurNavigation);

  /** "(champ obligatoire)" next to the birth year of the partner (champdec2 in calc.js). */
  protected readonly conjointObligatoire = computed(() =>
    ['M', 'O'].includes(this.form.etatCivil.pre_situation_famille().value()),
  );
}
