export const environment = {
    production: true,
    serverUrl: 'https://api.clubromo.innovimpactdev.cloud',
    apiUrl: 'https://api.clubromo.innovimpactdev.cloud/api',
    endpoints: {
        auth: {
            login: '/auth/login/admin',
            logout: '/auth/logout',
            forgotPasswordRequest: '/auth/forget-password/request',
            forgotPasswordResendOtp: '/auth/forget-password/resend-otp',
            forgotPasswordVerifyOtp: '/auth/forget-password/verify-otp',
            forgotPasswordReset: '/auth/forget-password/reset',
        },
        admin: {
            dashboard: '/admin/dashboard',
            profile: '/admin/profile',
            profilePhoto: '/admin/profile/photo',
            users: '/admin/users',
            notifications: '/admin/notifications',
        },
        commissions: {
            stats: '/admin/commissions/stats',
        },
        campaigns: {
            list: '/admin/campaigns',
            detail: '/admin/campaigns',
            block: '/admin/campaigns',
            validate: '/admin/campaigns',
            pending: '/admin/campaigns/pending',
            stats: '/admin/campaigns/stats',
            preview: '/admin/campaigns',
        },
        payments: {
            list: '/admin/payments',
            validate: '/admin/payments',
            export: '/admin/payments/export',
        },
            finance: {
                vueGlobale:    '/admin/finance/vue-globale',
                parCampagne:   '/admin/finance/par-campagne',
                tresorerie:    '/admin/finance/tresorerie',
                reversements:  '/admin/finance/reversements',
                alertes:       '/admin/finance/alertes',
                journal:       '/admin/finance/journal',
            },
        publicites: {
            list: '/admin/publicites',
        },
        commerciaux: {
            list: '/admin/commerciaux',
            create: '/admin/commerciaux',
        },
        parametres: {
            get: '/admin/parametres',
            update: '/admin/parametres',
        },
    },
};
