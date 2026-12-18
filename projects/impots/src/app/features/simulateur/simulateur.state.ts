import { computed, Injectable, signal } from '@angular/core';
import { FieldTree, form } from '@angular/forms/signals';
import { GenericFormStateService } from '../../shared/service/generic-form-state.service';
import { defaultSimulateurState, fieldMeta, SimulateurState } from './simulateur.model';
import { SIMULATEUR_PAGES, SimulateurPageDef } from './simulateur.pages';
import { simulateurSchema } from './simulateur.schema';

export interface PageError {
  message: string;
  /** CSS selector of the input to focus once the message is closed. */
  focus: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class SimulateurStateService extends GenericFormStateService<SimulateurState> {
  protected override readonly _state = signal(structuredClone(defaultSimulateurState));
  readonly simulateurForm = form(this._state, simulateurSchema);

  /** Steps of the journey: the chosen "rubriques" between the fixed first and last steps. */
  readonly journey = computed(() => {
    const rubriques = this.state().rubriques;
    return SIMULATEUR_PAGES.filter((page) => !page.choice || rubriques[page.choice]);
  });

  /**
   * Values sent to the calculation of the official simulator, as restit() does:
   * "1AJ" => "32000" for every filled box of the steps of the journey.
   */
  readonly calcul = computed(() => {
    const state = this.state();
    const values: Record<string, string> = {};
    for (const page of this.journey()) {
      if (!page.key || page.key === 'rubriques') continue;
      const pageState = state[page.key] as unknown as Record<string, string | boolean>;
      const meta = fieldMeta[page.key] as Record<string, { kind: string; checkedValue?: string }>;
      for (const [name, value] of Object.entries(pageState)) {
        const code = name.replace(/^_/, '');
        if (meta[name].kind === 'checkbox') {
          if (value) values[code] = meta[name].checkedValue ?? '1';
        } else if (value !== '') {
          values[code] = String(value);
        }
      }
    }
    return values;
  });

  /** First error of a step, in the order of its inputs, like the check functions of the original. */
  firstError(page: SimulateurPageDef): PageError | null {
    if (!page.key) return null;
    const pageForm = this.simulateurForm[page.key] as unknown as FieldTree<Record<string, unknown>> &
      Record<string, FieldTree<unknown>>;
    for (const name of Object.keys(fieldMeta[page.key])) {
      const error = pageForm[name]().errors()[0];
      if (error) return { message: error.message ?? error.kind, focus: `[data-field="${page.key}.${name}"]` };
    }
    const error = pageForm().errors()[0];
    return error ? { message: error.message ?? error.kind, focus: `[data-field^="${page.key}."]` } : null;
  }

  reset(): void {
    this._state.set(structuredClone(defaultSimulateurState));
  }
}
