import { Routes } from '@angular/router';

export const routes: Routes = [
  {path:'tableau-de-bord', loadComponent: () => import('./pages/tableau-de-bord/tableau-de-bord-component/tableau-de-bord-component.component').then(m => m.TableauDeBordComponentComponent) },
];
