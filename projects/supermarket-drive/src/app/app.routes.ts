import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'rayons',
    title: 'Rayons',
    loadComponent: async () => (await import('./features/catalog/catalog')).CatalogPage,
  },
  { path: 'panier', title: 'Panier', loadComponent: async () => (await import('./features/cart/cart')).CartPage },
  {
    path: 'retrait',
    title: 'Créneau de retrait',
    loadComponent: async () => (await import('./features/checkout/checkout')).CheckoutPage,
  },
  {
    path: 'confirmation',
    title: 'Commande confirmée',
    loadComponent: async () => (await import('./features/checkout/confirmation')).ConfirmationPage,
  },
  { path: '', pathMatch: 'full', redirectTo: 'rayons' },
  { path: '**', redirectTo: 'rayons' },
];
