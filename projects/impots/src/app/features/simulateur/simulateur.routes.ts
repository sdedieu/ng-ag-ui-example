import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { SIMULATEUR_PAGES } from './simulateur.pages';
import { SimulateurStateService } from './simulateur.state';

/** A step that is not part of the journey (rubrique not chosen) sends back to the first step. */
const inJourney: CanActivateFn = (route) => {
  const journey = inject(SimulateurStateService).journey();
  return journey.some((page) => page.slug === route.routeConfig?.path)
    ? true
    : inject(Router).createUrlTree(['/', SIMULATEUR_PAGES[0].slug]);
};

export const simulateurRoutes: Routes = [
  ...SIMULATEUR_PAGES.map((page) => ({
    path: page.slug,
    loadComponent: page.load,
    canActivate: [inJourney],
  })),
  { path: '**', redirectTo: SIMULATEUR_PAGES[0].slug },
];
