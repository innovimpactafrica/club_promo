import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    // Layout principale
    path: '',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component')
        .then(m => m.MainLayoutComponent),
    // Pages enfants
    children: [
       {
        path: '',
        redirectTo: 'tableau-de-bord',
        pathMatch: 'full'
      },

      // Tableau de bord

      {

        path: 'tableau-de-bord',
        loadComponent: () =>
          import('./pages/tableau-de-bord/tableau-de-bord-component/tableau-de-bord-component.component')
            .then(m => m.TableauDeBordComponentComponent),
            data: { title: 'Tableau de bord' }
      },


      // Campagnes

      {
        path: 'campagne',
        loadComponent: () =>
          import('./pages/campagne/campagne-component/campagne-component.component')
            .then(m => m.CampagneComponentComponent),
            data: { title: 'Campagnes' }
      },

      {
        path: 'detail-campagne',
        loadComponent: () =>
          import('./pages/campagne/detail-campagne/detail-campagne.component')
            .then(m => m.DetailCampagneComponent),
            data: { title: 'Campagnes' }

      },

      // Utilisateurs


      {
        path: 'utilisateur',
        loadComponent: () =>
          import('./pages/utilisateur/utilisateur-component/utilisateur-component.component')
            .then(m => m.UtilisateurComponentComponent),
            data: { title: 'Utilisateurs' }
      },

      {
        path: 'detail-utilisateur',
        loadComponent: () =>
          import('./pages/utilisateur/detail-utilisateur/detail-utilisateur.component')
            .then(m => m.DetailUtilisateurComponent),
            data: { title: 'Utilisateurs' }
      },

      //Commissions

      {
        path: 'commission',
        loadComponent: () =>
          import('./pages/commission/commission-component/commission-component.component')
            .then(m => m.CommissionComponentComponent),
            data: { title: 'Commissions' }
      },

    ]
  }
];
