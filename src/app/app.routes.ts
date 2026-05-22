import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Redirect root directly to login page (highest priority)
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full',
  },

  // Auth routes - No layout, no guard
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./Auth/page-login/page-login-component/page-login-component.component')
            .then(m => m.PageLoginComponentComponent),
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./Auth/forgot-password/forgot-password.component')
            .then(m => m.ForgotPasswordComponent),
      },
      {
        path: 'verify-otp',
        loadComponent: () =>
          import('./Auth/verify-otp/verify-otp.component')
            .then(m => m.VerifyOtpComponent),
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./Auth/reset-password/reset-password.component')
            .then(m => m.ResetPasswordComponent),
      }
    ]
  },

  // Protected routes - All use MainLayout and AuthGuard
  {
    path: 'tableau-de-bord',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './pages/tableau-de-bord/tableau-de-bord-component/tableau-de-bord-component.component'
          ).then((m) => m.TableauDeBordComponentComponent),
        data: { title: 'Tableau de bord' },
      },
    ],
  },

  {
    path: 'campagne',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './pages/campagne/campagne-component/campagne-component.component'
          ).then((m) => m.CampagneComponentComponent),
        data: { title: 'Campagnes' },
      },
    ],
  },

  {
    path: 'detail-campagne/:id',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './pages/campagne/detail-campagne/detail-campagne.component'
          ).then((m) => m.DetailCampagneComponent),
        data: { title: 'Campagnes' },
      },
    ],
  },

  {
    path: 'utilisateur',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './pages/utilisateur/utilisateur-component/utilisateur-component.component'
          ).then((m) => m.UtilisateurComponentComponent),
        data: { title: 'Utilisateurs' },
      },
    ],
  },

  {
    path: 'detail-utilisateur/:id',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './pages/utilisateur/detail-utilisateur/detail-utilisateur.component'
          ).then((m) => m.DetailUtilisateurComponent),
        data: { title: 'Utilisateurs' },
      },
    ],
  },

  {
    path: 'commission',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './pages/commission/commission-component/commission-component.component'
          ).then((m) => m.CommissionComponentComponent),
        data: { title: 'Commissions' },
      },
    ],
  },
  {
    path: 'finance',
    redirectTo: 'commission',
    pathMatch: 'full',
  },


  {
    path: 'mon-compte',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './pages/mon-compte/mon-compte-component/mon-compte-component.component'
          ).then((m) => m.MonCompteComponentComponent),
        data: { title: 'Mon compte' },
      },
    ],
  },

  {
    path: 'notifications',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './pages/notifications/notifications.component'
          ).then((m) => m.NotificationsComponent),
        data: { title: 'Notifications' },
      },
    ],
  },

  {
    path: 'publicites',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './pages/publicites/publicites-component/publicites-component.component'
          ).then((m) => m.PublicitesComponentComponent),
        data: { title: 'Publicités' },
      },
    ],
  },

  {
    path: 'journal',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './pages/journal/journal-component/journal-component.component'
          ).then((m) => m.JournalComponentComponent),
        data: { title: 'Journal d\'audit' },
      },
    ],
  },

  // Redirect any unknown routes to login
  {
    path: '**',
    redirectTo: 'auth/login'
  }
];
