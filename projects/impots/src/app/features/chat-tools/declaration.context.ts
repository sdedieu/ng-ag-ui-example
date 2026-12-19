import { inject } from '@angular/core';
import { ChatContext, ChatStateService } from 'ag-ui-chat';
import { fieldMeta } from '../simulateur/simulateur.model';
import { MILLESIME } from '../simulateur/simulateur.schema';
import { SimulateurNavigation } from '../simulateur/simulateur.navigation';
import { SimulateurStateService } from '../simulateur/simulateur.state';

// What the assistant must know about this application, whatever the page.
export function declarationContext(): ChatContext {
  const navigation = inject(SimulateurNavigation);
  const simulateur = inject(SimulateurStateService);
  return {
    description: `Application : déclaration des revenus ${MILLESIME} (impôt payé en ${MILLESIME + 1}), reprise du simulateur officiel de l'impôt sur le revenu, modèle complet. Réponds en français.
L'utilisateur parle de sa situation en langage courant (« cette année » = ${MILLESIME}) : traduis-la en cases avec chercher_cases_declaration puis remplir_declaration.
N'invente aucun montant. Ne coche jamais une case par défaut sans indice dans le message.`,
    value: () => ({
      pageActuelle: navigation.currentPage()?.slug ?? null,
      parcours: simulateur.journey().map((page) => page.slug),
    }),
  };
}

/** Shares the filled boxes and the first error of each step with the assistant (frontendState). */
export function shareDeclarationState(): void {
  const chatState = inject(ChatStateService, { optional: true });
  const simulateur = inject(SimulateurStateService);
  chatState?.registerStateSource('declaration', () => {
    const state = simulateur.state();
    const filled: Record<string, Record<string, unknown>> = {};
    for (const [page, fields] of Object.entries(fieldMeta)) {
      for (const [field, meta] of Object.entries(fields)) {
        const value = (state[page as keyof typeof state] as unknown as Record<string, unknown>)[field];
        const empty = meta.kind === 'checkbox' ? value === false : value === '';
        // Radio groups always have a value: share them, they describe the household.
        if (!empty || meta.kind === 'radio') (filled[page] ??= {})[field.replace(/^_/, '')] = value;
      }
    }
    return filled;
  });
  chatState?.registerStateSource('declarationErreurs', () =>
    simulateur
      .journey()
      .map((page) => ({ page: page.slug, erreur: simulateur.firstError(page)?.message }))
      .filter(({ erreur }) => erreur),
  );
}
