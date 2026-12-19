import { navigationTool } from 'ag-ui-chat';
import { SIMULATEUR_PAGES } from '../simulateur/simulateur.pages';
import { CHERCHER_CASES_TOOL, REMPLIR_DECLARATION_TOOL } from './declaration';

export * from './declaration';
export * from './declaration.context';

export const ROUTER_NAVIGATE_TOOL = navigationTool({
  description: `Affiche une page (étape) de la déclaration. Les pages d'une rubrique non cochée ne sont pas accessibles : remplir_declaration coche les rubriques des cases qu'il remplit.
Pages : ${SIMULATEUR_PAGES.map((page) => page.slug).join(', ')}.`,
  routes: SIMULATEUR_PAGES.map((page) => `/${page.slug}`),
  routeDescription: 'Adresse de la page, ex. "/etat-civil".',
  loadingMessage: 'Changement de page',
});

// Registered through provideChatTools() in app.config.ts.
export const APP_TOOLS = [CHERCHER_CASES_TOOL, REMPLIR_DECLARATION_TOOL, ROUTER_NAVIGATE_TOOL];
