import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component')
        .then(m => m.MainLayoutComponent),

    children: [
       {
        path: '',
        redirectTo: 'tableau-de-bord',
        pathMatch: 'full'
      },

      {

        path: 'tableau-de-bord',
        loadComponent: () =>
          import('./pages/tableau-de-bord/tableau-de-bord-component/tableau-de-bord-component.component')
            .then(m => m.TableauDeBordComponentComponent)
      },

      {
        path: 'campagne',
        loadComponent: () =>
          import('./pages/campagne/campagne-component/campagne-component.component')
            .then(m => m.CampagneComponentComponent)
      }
    ]
  }
];
