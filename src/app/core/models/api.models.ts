// ============================================
// AUTH MODELS
// ============================================

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    message: string;
    token: string;
    utilisateur: AdminUser;
    redirect_url: string;
}

export interface AdminUser {
    id: string;
    email: string;
    telephone: string;
    nom_complet: string;
    role: string;
    photoUrl?: string;
}

export interface ForgotPasswordRequest {
    email: string;
}

export interface ForgotPasswordResponse {
    message: string;
    user_id: string;
    otp_sent_to: string;
    exists: boolean;
    activated: boolean;
    otp_sent: boolean;
}

export interface ResendOtpRequest {
    user_id: string;
}

export interface VerifyOtpRequest {
    user_id: string;
    otp_code: string;
}

export interface ResendOtpResponse {
    message: string;
    user_id: string;
    otp_sent_to: string;
}

export interface VerifyOtpResponse {
    message: string;
    user_id: string;
    reset_token: string;
    verified?: boolean;
}

export interface ResetPasswordRequest {
    reset_token: string;
    new_password: string;
    new_password_confirmation: string;
}

export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
}

// ============================================
// DASHBOARD MODELS
// ============================================

export interface DashboardResponse {
    cartes_resume: DashboardCards;
    evolution_revenus: RevenueEvolution[];
    statut_campagnes: CampaignStatusStats;
    campagnes_par_categorie: CategoryStats[];
    activite_recente: Activity[];
    kpis: DashboardKPIs;
    periode: DashboardPeriod;
}

export interface DashboardCards {
    utilisateurs: CardData;
    campagnes_actives: CardData;
    revenus_mensuels: CardData;
    en_attente_validation: CardData;
}

export interface CardData {
    valeur: number;
    valeur_formatee?: string;
    evolution: string;
    periode: string;
}

export interface RevenueEvolution {
    mois: string;
    revenus: number;
    commissions: number;
}

export interface CampaignStatusStats {
    validees: number;
    en_attente: number;
    bloquees: number;
    expirees: number;
    terminees: number;
}

export interface CategoryStats {
    categorie: string;
    code: string;
    nombre: number;
}

export interface Activity {
    type: 'utilisateur_inscrit' | 'campagne_validee' | 'paiement_effectue' | 'campagne_bloquee'; // Add other types as needed
    message: string;
    date_activite: string;
    temps_ecoule: string;
    reference_id: string;
}

export interface DashboardKPIs {
    taux_conversion: KPIData;
    coupons_utilises: KPIData;
    satisfaction_marchands: KPIData;
}

export interface KPIData {
    valeur: number;
    valeur_formatee: string;
}

export interface DashboardPeriod {
    jours: number;
    date_debut: string;
    date_fin: string;
}

// ============================================
// CAMPAIGN MODELS
// ============================================

export interface PendingCampaign {
    id: string;
    nom: string;
    description: string;
    type_reduction: 'pourcentage' | 'montant_fixe';
    valeur_reduction: string;
    prix_original: string;
    total_coupons: number;
    date_fin: string;
    cree_le: string;
    marchand_id: string;
    marchand_nom: string;
    marchand_email: string;
    categorie_code: string;
    categorie_nom: string;
}

export interface PendingCampaignResponse {
    rows: PendingCampaign[];
    pagination: {
        page: number;
        limit: number;
        total: number;
    };
}

export interface Campaign {
    id: string;
    title: string;
    description: string;
    merchantId: string;
    merchantName: string;
    status: CampaignStatus;
    startDate: string;
    endDate: string;
    budget: number;
    spent: number;
    impressions: number;
    clicks: number;
    conversions: number;
    createdAt: string;
    updatedAt: string;
}

export type CampaignStatus =
    | 'pending'
    | 'active'
    | 'blocked'
    | 'completed'
    | 'rejected';

export interface CampaignStats {
    total: number;
    active: number;
    pending: number;
    blocked: number;
    completed: number;
    totalBudget: number;
    totalSpent: number;
    totalImpressions: number;
    totalClicks: number;
    totalConversions: number;
}

export interface CampaignPreview {
    id: string;
    nom: string;
    description: string;
    categorie: string;
    date_creation: string;
    marchand: {
        nom: string;
        logo: string | null;
    };
    statut: string;
    reduction: number;
    prix_initial: number;
    prix_apres_reduction: number;
    date_debut: string;
    date_fin: string;
    coupons: {
        disponibles: number;
        utilises: number;
        expires: number;
        pourcentage_disponible: number;
        pourcentage_utilises: number;
        pourcentage_expires: number;
    };
}


// ============================================
// CAMPAIGN DETAIL (real API response)
// ============================================

export interface CampaignDetail {
    id: string;
    nom: string;
    description: string;
    type_reduction: 'pourcentage' | 'montant_fixe';
    valeur_reduction: string;
    prix_original: string;
    total_coupons: number;
    date_debut: string;
    date_fin: string;
    statut: string;
    cree_le: string;
    marchand_id: string;
    marchand_nom: string;
    marchand_email: string;
    marchand_logo: string | null;
    categorie_id: string;
    categorie_code: string;
    categorie_nom: string;
}

export interface CouponDetail {
    id: string;
    code: string;
    statut: string;
    date_expiration: string;
    date_debut?: string;
    date_fin?: string;
    client_nom?: string;
    date_paiement?: string;
    mode_paiement?: string;
}

export interface CampaignDetailResponse {
    campagne: CampaignDetail;
    coupons: CouponDetail[];
}

export interface CampaignValidationResponse {
    campagne_id: string;
    statut: string;
    coupons_generes: number;
    message: string;
}

export interface CampaignFilters {
    status?: CampaignStatus;
    merchantId?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    page?: number;
    limit?: number;
}

// ============================================
// PAYMENT MODELS
// ============================================

export interface Payment {
    id: string;
    merchantId: string;
    merchantName: string;
    amount: number;
    currency: string;
    status: PaymentStatus;
    method: string;
    transactionId: string;
    campaignId?: string;
    campaignTitle?: string;
    createdAt: string;
    validatedAt?: string;
    validatedBy?: string;
}

export type PaymentStatus =
    | 'pending'
    | 'validated'
    | 'rejected'
    | 'refunded';

export interface PaymentFilters {
    status?: PaymentStatus;
    merchantId?: string;
    startDate?: string;
    endDate?: string;
    minAmount?: number;
    maxAmount?: number;
    search?: string;
    page?: number;
    limit?: number;
}

// ============================================
// PROFILE MODELS
// ============================================

export interface AdminProfile {
    id: string;
    email: string;
    telephone: string;
    nom_complet: string;
    role: string;
    est_actif: boolean;
    email_verifie: boolean;
    photo: string | null;
    cree_le: string;
    mis_a_jour_le: string;
}

export interface UpdateProfileRequest {
    nom_complet?: string;
    email?: string;
    telephone?: string;
}

export interface UpdatePhotoResponse {
    photo: string;
}

// ============================================
// USER LIST MODELS
// ============================================

export interface UtilisateurDetail {
    id: string;
    nom_complet: string;
    nom_entreprise: string | null;
    email: string;
    telephone: string;
    role: string;
    type: string;
    est_actif: boolean;
    statut: string;
    logo: string | null;
    email_verifie: boolean;
    categorie_entreprise: string | null;
    derniere_connexion: string;
    cree_le: string;
    mis_a_jour_le: string;
    statistiques: {
        nombre_campagnes: number;
        nombre_coupons_emis: number;
        nombre_coupons_achetes: number;
    };
}

export interface ToggleStatusResponse {
    message: string;
    utilisateur: {
        id: string;
        nom: string;
        est_actif: boolean;
        statut: string;
        raison: string | null;
    };
}

export interface Utilisateur {
    id: string;
    nom_ou_raison_sociale: string;
    nom_complet: string;
    nom_entreprise: string | null;
    email: string;
    telephone: string;
    type: string;
    role: string;
    statut: string;
    est_actif: boolean;
    logo: string | null;
    derniere_connexion: string;
    cree_le: string;
    mis_a_jour_le: string;
}

export interface UtilisateurListResponse {
    utilisateurs: Utilisateur[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
    };
}

// ============================================
// CAMPAIGN LIST MODELS
// ============================================

export interface CampagneListItem {
    id: string;
    nom: string;
    description: string;
    statut: string;
    type_reduction: 'pourcentage' | 'montant_fixe';
    valeur_reduction: string;
    prix_original: string;
    total_coupons: number;
    cree_le: string;
    marchand_id: string;
    marchand_nom: string;
    marchand_logo: string | null;
    categorie_id: string;
    categorie_nom: string;
}

export interface CampagneListResponse {
    campagnes: CampagneListItem[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
    };
}

// ============================================
// COMMISSION MODELS
// ============================================

export interface CommissionStatsResponse {
    cartes: {
        revenus_totaux: {
            valeur: number;
            valeur_formatee: string;
            evolution: string;
            periode: string;
        };
        commissions: {
            valeur: number;
            valeur_formatee: string;
            pourcentage: number;
        };
        a_reverser: {
            valeur: number;
            valeur_formatee: string;
            detail: string;
        };
        deja_verse: {
            valeur: number;
            valeur_formatee: string;
            detail: string;
        };
    };
    evolution_revenus_paiements: {
        mois: string;
        revenus: number;
        commissions: number;
        versements: number;
    }[];
    statut_paiements: {
        statut: string;
        label: string;
        nombre: number;
    }[];
}

// ============================================
// PUBLICITE MODELS
// ============================================

export interface Publicite {
    id: string;
    label: string;
    logo: string;
    action: string;
    couleur: string;
    date_debut: string;
    date_fin: string;
    est_active: boolean;
    cree_par: string;
    cree_le: string;
    mis_a_jour_le: string;
}

export interface PubliciteListResponse {
    message: string;
    pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
    };
    publicites: Publicite[];
}

// ============================================
// ERROR MODELS
// ============================================

export interface ApiError {
    success: false;
    message: string;
    errors?: Record<string, string[]>;
    statusCode?: number;
}

export interface ValidationError {
    field: string;
    message: string;
}

// ============================================
// VERSEMENT (PAYMENT HISTORY) MODELS
// ============================================

export interface Versement {
    marchand_id: string;
    marchand: {
        nom: string;
        logo: string | null;
    };
    campagnes: number;
    coupons: {
        utilises: number;
        total: number;
        pourcentage: number;
    };
    revenus: number;
    commission: number;
    montant_a_reverser: number;
    statut: 'complete' | 'en_attente' | string;
    reversement_id: string | null;
    date_versement: string | null;
}

export interface VersementListResponse {
    versements: Versement[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
    };
}

// ============================================
// NOTIFICATION MODELS
// ============================================

export interface NotificationUser {
    id: string;
    nom: string;
    email: string;
    role: string;
}

export interface NotificationCoupon {
    id: string;
    qr_code: string;
    statut: string;
}

export interface NotificationCampaign {
    id: string;
    nom: string;
    statut: string;
}

export interface Notification {
    id: string;
    type: string;
    message: string;
    envoye_le: string;
    lu: boolean;
    canal: string;
    date_groupee: string;
    temps_ecoule: string;
    utilisateur: NotificationUser;
    coupon: NotificationCoupon | null;
    campagne: NotificationCampaign | null;
}

export interface NotificationStats {
    total: number;
    lues: number;
    non_lues: number;
    par_canal: {
        email: number;
        sms: number;
        autre: number;
    };
    par_type: Record<string, number>;
    total_utilisateurs_concernes: number;
}

export interface NotificationListResponse {
    notifications: Notification[];
    notifications_par_date: Record<string, Notification[]>;
    pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
    };
    stats: NotificationStats;
    filtres: {
        search: string | null;
        type: string | null;
        lu: boolean | null;
        canal: string | null;
        utilisateur_id: string | null;
        date_debut: string | null;
        date_fin: string | null;
    };
}

