import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { MsgBoxService } from '../../shared/ui/msg-box/msg-box.service';
import { SIMULATEUR_PAGES } from './simulateur.pages';
import { SimulateurStateService } from './simulateur.state';

/** Address of the calculation of the official simulator (restit() in calc_complet.js). */
export const CALCUL_URL = 'https://simulateur-ir-ifi.impots.gouv.fr/cgi-bin/calc-2027.cgi';
const RECHERCHE = 'Rechercher dans le formulaire (raccourci touche Alt + J)';

/**
 * Moves between the steps of the simulator. The current step is the route;
 * the list of steps is derived from the state.
 */
@Injectable({ providedIn: 'root' })
export class SimulateurNavigation {
  private readonly _router = inject(Router);
  private readonly _state = inject(SimulateurStateService);
  private readonly _msgBox = inject(MsgBoxService);

  private readonly _url = toSignal(
    this._router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this._router.url },
  );

  readonly currentPage = computed(() => {
    const slug = this._url().split(/[?#]/)[0].replace(/^\//, '');
    return SIMULATEUR_PAGES.find((page) => page.slug === slug) ?? null;
  });

  private readonly _index = computed(() => {
    const current = this.currentPage();
    return this._state.journey().findIndex((page) => page.id === current?.id);
  });

  next(event: Event): void {
    event.preventDefault();
    const current = this.currentPage();
    if (!current) return;
    const error = this._state.firstError(current);
    if (error) {
      this._msgBox.open(error.message, error.focus);
      return;
    }
    this.go(this._index() + 1);
  }

  previous(event: Event): void {
    event.preventDefault();
    this.go(this._index() - 1);
  }

  restart(event: Event): void {
    event.preventDefault();
    this.go(0);
  }

  /** Sends the boxes to the calculation of the official simulator, in a new tab. */
  calculer(event: Event): void {
    event.preventDefault();
    const formulaire = document.createElement('form');
    formulaire.method = 'POST';
    formulaire.action = CALCUL_URL;
    formulaire.target = '_blank';
    for (const [name, value] of Object.entries(this._state.calcul())) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      formulaire.appendChild(input);
    }
    document.body.appendChild(formulaire);
    formulaire.submit();
    formulaire.remove();
  }

  scrollTo(event: Event, anchor: string): void {
    event.preventDefault();
    const target = document.getElementById(anchor) ?? document.getElementsByName(anchor)[0];
    target?.scrollIntoView();
  }

  popup(event: Event, url: string, width: number, height: number): void {
    event.preventDefault();
    window.open(
      url,
      'dgi',
      `toolbar=no,width=${width},height=${height},directories=no,status=no,scrollbars=yes,resizable=no,menubar=no`,
    );
  }

  searchFocus(input: HTMLInputElement): void {
    if (input.value === RECHERCHE) {
      input.value = '';
      input.className = 'recherche2';
    }
  }

  searchBlur(input: HTMLInputElement): void {
    if (input.value === '') {
      input.value = RECHERCHE;
      input.className = 'recherche';
    }
  }

  /** Finds the next occurrence of the text in the page, as find.js does. */
  find(input: HTMLInputElement): void {
    const text = input.value;
    if (!text || text === RECHERCHE) return;
    (window as Window & { find?: (text: string) => boolean }).find?.(text);
  }

  private go(index: number): void {
    const page = this._state.journey()[index];
    if (!page) return;
    this._router.navigate(['/', page.slug]).then(() => document.getElementById('menudroite')?.scrollTo(0, 0));
  }
}
