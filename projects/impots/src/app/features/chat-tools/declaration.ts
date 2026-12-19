import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { defineTool } from 'ag-ui-chat';
import type { CatalogEntry } from '../simulateur/simulateur.catalog';
import { SimulateurState } from '../simulateur/simulateur.model';
import { SIMULATEUR_PAGES } from '../simulateur/simulateur.pages';
import { SimulateurNavigation } from '../simulateur/simulateur.navigation';
import { SimulateurStateService } from '../simulateur/simulateur.state';

type Valeur = string | number | boolean;

// The catalogue is about 300 kB: loaded only when the assistant first needs it.
let catalog: Promise<Map<string, CatalogEntry>> | undefined;
function boxes(): Promise<Map<string, CatalogEntry>> {
  catalog ??= import('../simulateur/simulateur.catalog').then(
    ({ SIMULATEUR_CATALOG }) => new Map(SIMULATEUR_CATALOG.map((entry) => [code(entry), entry])),
  );
  return catalog;
}

/** "1AJ" for the field "_1AJ"; radio groups and rubriques keep their name. */
export const code = (entry: { field: string }) => entry.field.replace(/^_/, '');

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function current(state: SimulateurState, entry: CatalogEntry): unknown {
  return (state[entry.page as keyof SimulateurState] as unknown as Record<string, unknown>)[entry.field];
}

/** Turns what the model sends into the value the form holds, or explains why it can't. */
function toValue(entry: CatalogEntry, value: Valeur): string | boolean {
  if (entry.kind === 'checkbox') {
    if (typeof value === 'boolean') return value;
    if (value === 'true' || value === '1' || value === 1) return true;
    if (value === 'false' || value === '0' || value === 0 || value === '') return false;
    throw new Error('attend true ou false');
  }
  if (entry.kind === 'radio') {
    const choice = String(value);
    if (entry.values?.[choice]) return choice;
    // The model may send the wording ("Métropole") instead of the value ("M").
    const byLabel = Object.entries(entry.values ?? {}).find(([, label]) => normalize(label).startsWith(normalize(choice)));
    if (byLabel) return byLabel[0];
    throw new Error(`valeurs possibles : ${JSON.stringify(entry.values)}`);
  }
  if (typeof value === 'boolean') throw new Error('attend un nombre');
  // Whole euros, as the official form: "80 000 €" => "80000".
  const text = String(value).replace(/[\s\u00a0\u202f€]/g, '');
  if (text !== '' && !/^[0-9]+$/.test(text)) {
    throw new Error('attend un nombre entier positif (euros arrondis, ou une année sur 4 chiffres)');
  }
  return text;
}

export const CHERCHER_CASES_TOOL = defineTool({
  name: 'chercher_cases_declaration',
  description: `Recherche les cases de la déclaration de revenus (simulateur 2042) qui correspondent à une situation ou un revenu décrit par l'utilisateur.
Renvoie, pour chaque case trouvée : son code (à utiliser dans remplir_declaration), sa rubrique, son libellé officiel, son type et sa valeur actuelle.
Utilise-la avant remplir_declaration pour toute case dont tu n'es pas sûr, avec plusieurs mots-clés en français (ex. ["actions gratuites", "gains d'acquisition"]) ou des codes (ex. ["1TZ"]).
Lis attentivement les libellés : ils précisent le déclarant (1AJ = déclarant 1, 1BJ = déclarant 2), les périodes et si le montant est avant ou après abattement.`,
  parameters: {
    type: 'object',
    properties: {
      mots: {
        type: 'array',
        minItems: 1,
        items: { type: 'string' },
        description: 'Mots-clés ou codes de case. Une case correspond quand son libellé contient tous les mots d\'au moins un élément.',
      },
    },
    required: ['mots'],
    additionalProperties: false,
  },
  loadingMessage: 'Recherche des cases de la déclaration',
  action: async ({ mots }: { mots: string[] }) => {
    const state = inject(SimulateurStateService).state();
    const queries = mots.map((mot) => normalize(mot).split(/[^a-z0-9]+/).filter((word) => word.length > 1));
    const found = [...(await boxes()).values()]
      .map((entry) => {
        const haystack = normalize(` ${code(entry)} ${entry.label} ${Object.values(entry.values ?? {}).join(' ')}`).replace(/[^a-z0-9]+/g, ' ');
        // A word matches the start of a word of the label: "rsu" must not match "poursuivant".
        const score = queries.filter((words) => words.length && words.every((word) => haystack.includes(` ${word}`))).length;
        return { entry, score };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20)
      .map(({ entry }) => ({
        code: code(entry),
        rubrique: SIMULATEUR_PAGES.find((page) => page.key === entry.page)?.slug,
        type: entry.kind,
        libelle: entry.label.length > 400 ? `${entry.label.slice(0, 400)}…` : entry.label,
        ...(entry.values ? { valeurs: entry.values } : {}),
        valeurActuelle: current(state, entry),
      }));
    return found.length
      ? { status: 'success', cases: found }
      : { status: 'not_found', message: 'Aucune case trouvée : essaie d\'autres mots-clés plus courts.' };
  },
});

export const REMPLIR_DECLARATION_TOOL = defineTool({
  name: 'remplir_declaration',
  description: `Pré-remplit la déclaration de revenus à partir de ce que l'utilisateur raconte en langage courant. Les arguments sont les cases à modifier, par code ; les autres cases ne changent pas.
Quand l'utilisateur décrit sa situation ou ses revenus, appelle cet outil dans la même réponse, sans attendre d'avoir toutes les informations : remplis ce qui est sûr, puis pose une question groupée pour le reste.
Les rubriques (page « rubriques ») des cases remplies sont cochées automatiquement, pour que leurs pages fassent partie du parcours.
L'outil affiche lui-même la première page modifiée. Réponds ensuite avec la liste des cases remplies (code, libellé court, valeur), les hypothèses faites, ce qui ne peut pas être saisi dans le simulateur et les erreurs renvoyées. Ne lance jamais le calcul toi-même.
Repères :
- Salaires, « j'ai gagné X € » (salarié) : 1AJ pour le déclarant 1, 1BJ pour le déclarant 2 (montant net imposable).
- Situation de famille au 31/12 : pre_situation_famille (M marié, O pacsé, C célibataire, D divorcé ou séparé, V veuf). Un divorce ou une séparation dans l'année donne une seule déclaration pour toute l'année en situation D : la date du divorce ne se saisit pas.
- Lieu de résidence : pre_situation_residence (M métropole, I Guadeloupe/Martinique/Réunion, G Guyane). Paris ou toute ville de métropole = M.
- L'année de naissance du déclarant (0DA) est obligatoire : demande-la si elle est inconnue.
- RSU et actions gratuites : ce sont des gains d'acquisition d'actions gratuites (rubrique autres revenus). Pour un plan qualifié attribué depuis le 1/1/2018 (cas le plus courant), la fraction jusqu'à 300 000 € se déclare après l'abattement de 50 % en 1TZ, avec le montant de l'abattement en 1WZ (25 000 € de gain => 1TZ 12 500 et 1WZ 12 500) et la fraction au-delà de 300 000 € en 1TT ; un plan non qualifié (souvent étranger) s'ajoute aux salaires en 1AJ s'il n'est pas déjà inclus dans le net imposable. Si la date ou la nature du plan (plan qualifié français ou non) est inconnue, applique ce cas courant en le présentant comme une hypothèse et demande confirmation. Ne mets jamais le gain brut entier en 1TZ : 1TZ est un montant après abattement. Vérifie les libellés avec chercher_cases_declaration.
- Le simulateur ne contient ni adresse, ni date de déménagement, ni dates d'évènements : dis-le simplement, sans inventer de case. Un déménagement en métropole ne change aucune case.`,
  parameters: {
    type: 'object',
    properties: {
      cases: {
        type: 'object',
        minProperties: 1,
        description: `Code de case => valeur. Montants en euros entiers sans symbole (ex. {"1AJ": "80000"}), années sur 4 chiffres, cases à cocher en true/false, boutons radio avec une des valeurs renvoyées par chercher_cases_declaration (ex. {"pre_situation_famille": "D"}). Une chaîne vide efface la case.`,
        additionalProperties: { type: ['string', 'number', 'boolean'] },
      },
    },
    required: ['cases'],
    additionalProperties: false,
  },
  loadingMessage: 'Pré-remplissage de la déclaration',
  action: async ({ cases }: { cases: Record<string, Valeur> }) => {
    const simulateur = inject(SimulateurStateService);
    const navigation = inject(SimulateurNavigation);
    const router = inject(Router);
    const catalogue = await boxes();
    const patch: Record<string, Record<string, string | boolean>> = {};
    const remplies: { code: string; valeur: string | boolean }[] = [];
    const refusees: { code: string; raison: string }[] = [];
    for (const [key, value] of Object.entries(cases)) {
      const entry = catalogue.get(key.trim().replace(/^_/, '').toUpperCase()) ?? catalogue.get(key.trim());
      if (!entry) {
        refusees.push({ code: key, raison: 'case inconnue : utilise chercher_cases_declaration' });
        continue;
      }
      try {
        const valeur = toValue(entry, value);
        (patch[entry.page] ??= {})[entry.field] = valeur;
        remplies.push({ code: code(entry), valeur });
      } catch (error) {
        refusees.push({ code: key, raison: (error as Error).message });
      }
    }
    // A box only counts when its page is in the journey: tick its rubrique.
    const rubriques: string[] = [];
    for (const key of Object.keys(patch)) {
      const choice = SIMULATEUR_PAGES.find((page) => page.key === key)?.choice;
      if (choice && !simulateur.state().rubriques[choice] && patch['rubriques']?.[choice] !== false) {
        (patch['rubriques'] ??= {})[choice] = true;
        rubriques.push(choice);
      }
    }
    simulateur.set(patch as Parameters<SimulateurStateService['set']>[0]);
    const pages = SIMULATEUR_PAGES.filter((page) => page.key && patch[page.key]);
    // Show what changed, unless the current page is one of the modified pages.
    const shown = navigation.currentPage();
    const target = pages.find((page) => page.key !== 'rubriques') ?? pages[0];
    if (target && !pages.some((page) => page.id === shown?.id)) await router.navigate(['/', target.slug]);
    return {
      status: refusees.length ? 'partial' : 'success',
      remplies,
      refusees,
      rubriquesCochees: rubriques,
      pagesModifiees: pages.map((page) => page.slug),
      pageAffichee: navigation.currentPage()?.slug,
      erreurs: pages
        .map((page) => ({ page: page.slug, erreur: simulateur.firstError(page)?.message }))
        .filter(({ erreur }) => erreur),
    };
  },
});
