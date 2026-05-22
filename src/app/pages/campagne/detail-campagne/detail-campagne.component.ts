import { NgIf, NgFor, NgClass, DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from "@angular/router";
import { CampaignService } from '../../../core/services/campaign.service';
import {
  CampaignDetail,
  CouponDetail,
  CampaignValidationResponse,
  ApiError
} from '../../../core/models/api.models';

@Component({
  selector: 'app-detail-campagne',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, FormsModule, RouterLink, DatePipe, DecimalPipe],
  templateUrl: './detail-campagne.component.html',
  styleUrl: './detail-campagne.component.css'
})
export class DetailCampagneComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private campaignService = inject(CampaignService);

  // Popups
  showValiderPopup = false;
  showRejeterPopup = false;
  showSuccessValider = false;
  showSuccessRejeter = false;

  // Données
  motifRejet = '';
  campaignId: string | null = null;
  campagne: CampaignDetail | null = null;
  coupons: CouponDetail[] = [];
  stats: any = null;
  isLoading = false;
  isValidating = false;
  failedMarchandLogo = false;

  onMarchandLogoError(): void {
    this.failedMarchandLogo = true;
  }

  get resolvedMarchandLogo(): string | null {
    if (!this.campagne) return null;
    const c = this.campagne as any;
    return c.marchand_logo || c.logo || c.marchand?.logo || null;
  }

  // Résultat de validation
  validationResult: CampaignValidationResponse | null = null;
  validationError: string | null = null;

  ngOnInit(): void {
    this.campaignId = this.route.snapshot.paramMap.get('id');
    if (this.campaignId) {
      this.loadCampaignDetail(this.campaignId);
    }
  }

  loadCampaignDetail(id: string): void {
    this.isLoading = true;
    this.failedMarchandLogo = false;
    this.campaignService.getCampaignDetail(id).subscribe({
      next: (res) => {
        this.campagne = res.campagne;
        this.coupons = res.coupons || [];
        this.stats = res.stats || null;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur chargement détail campagne', err);
        this.isLoading = false;
      }
    });
  }

  // --- Valeurs calculées ---

  get prixApresReduction(): number {
    if (!this.campagne) return 0;
    const prix = parseFloat(this.campagne.prix_original);
    const valeur = parseFloat(this.campagne.valeur_reduction);
    if (this.campagne.type_reduction === 'pourcentage') {
      return prix - (prix * valeur / 100);
    }
    return prix - valeur;
  }

  get reductionLabel(): string {
    if (!this.campagne) return '';
    if (this.campagne.type_reduction === 'pourcentage') {
      return `${this.campagne.valeur_reduction}%`;
    }
    return `${parseFloat(this.campagne.valeur_reduction).toLocaleString('fr-FR')} FCFA`;
  }

  get couponsDisponibles(): number {
    return this.stats?.disponibles?.valeur ?? 0;
  }

  get couponsVendus(): number {
    return this.stats?.vendus?.valeur ?? 0;
  }

  get couponsExpires(): number {
    return this.stats?.expires?.valeur ?? 0;
  }

  get totalCoupons(): number {
    return this.stats?.total ?? (this.campagne?.total_coupons || this.coupons.length || 0);
  }

  pourcentageDisponibles(): number {
    return this.stats?.disponibles?.pourcentage ?? 0;
  }

  pourcentageVendus(): number {
    return this.stats?.vendus?.pourcentage ?? 0;
  }

  pourcentageExpires(): number {
    return this.stats?.expires?.pourcentage ?? 0;
  }

  // --- Statut ---

  get canPerformActions(): boolean {
    return this.campagne?.statut === 'en_attente';
  }

  get isAlreadyValidated(): boolean {
    return this.campagne?.statut === 'validee' || this.campagne?.statut === 'active';
  }

  getStatutLabel(statut: string | undefined): string {
    switch (statut) {
      case 'en_attente': return 'En attente';
      case 'validee':
      case 'active': return 'Validée';
      case 'bloquee':
      case 'rejected': return 'Bloquée';
      case 'expiree': return 'Expirée';
      case 'terminee':
      case 'completed': return 'Terminée';
      default: return statut || 'Inconnu';
    }
  }

  getStatutClasses(statut: string | undefined): string {
    switch (statut) {
      case 'en_attente': return 'bg-yellow-50 text-yellow-600 border-yellow-200';
      case 'validee':
      case 'active': return 'bg-green-50 text-green-600 border-green-200';
      case 'bloquee':
      case 'rejected': return 'bg-red-50 text-red-600 border-red-200';
      case 'expiree': return 'bg-gray-100 text-gray-600 border-gray-200';
      case 'terminee':
      case 'completed': return 'bg-blue-50 text-blue-600 border-blue-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  }

  getCouponStatutLabel(statut: string): string {
    switch (statut) {
      case 'disponible': return 'Disponible';
      case 'utilise': return 'Utilisé';
      case 'expire': return 'Expiré';
      default: return statut;
    }
  }

  getCouponStatutClasses(statut: string): string {
    switch (statut) {
      case 'disponible': return 'bg-gray-100 text-gray-600';
      case 'utilise': return 'bg-green-100 text-green-700';
      case 'expire': return 'bg-red-100 text-red-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  }

  getCouponDotClass(statut: string): string {
    switch (statut) {
      case 'disponible': return 'bg-gray-400';
      case 'utilise': return 'bg-green-600';
      case 'expire': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  }

  // --- Validation ---

  openValider() {
    if (this.isAlreadyValidated) {
      this.validationError = 'Cette campagne a déjà été validée.';
      return;
    }
    this.validationError = null;
    this.showValiderPopup = true;
  }

  closeValider() {
    this.showValiderPopup = false;
  }

  confirmValider() {
    if (!this.campaignId) return;

    this.isValidating = true;
    this.validationError = null;

    this.campaignService.validateCampaign(this.campaignId).subscribe({
      next: (res) => {
        this.isValidating = false;
        this.showValiderPopup = false;
        this.validationResult = res.data ?? null;
        this.showSuccessValider = true;

        // Recharger le détail pour mettre à jour statut + coupons
        if (this.campaignId) {
          this.loadCampaignDetail(this.campaignId);
        }

        setTimeout(() => {
          this.showSuccessValider = false;
        }, 4000);
      },
      error: (err: ApiError) => {
        this.isValidating = false;
        this.showValiderPopup = false;

        if (err.statusCode === 409 || err.message?.toLowerCase().includes('déjà validée')) {
          this.validationError = 'Cette campagne a déjà été validée.';
        } else if (err.statusCode === 0) {
          this.validationError = 'Erreur réseau. Vérifiez votre connexion et réessayez.';
        } else {
          this.validationError = err.message || 'Une erreur est survenue lors de la validation.';
        }

        if (this.campaignId) {
          this.loadCampaignDetail(this.campaignId);
        }
      }
    });
  }

  dismissError() {
    this.validationError = null;
  }

  // --- Blocage ---

  openRejeter() {
    this.showRejeterPopup = true;
  }

  closeRejeter() {
    this.showRejeterPopup = false;
  }

  confirmRejet() {
    if (!this.motifRejet.trim()) {
      alert('Veuillez saisir un motif');
      return;
    }
    if (!this.campaignId) return;

    this.campaignService.blockCampaign(this.campaignId, this.motifRejet.trim()).subscribe({
      next: () => {
        this.showRejeterPopup = false;
        this.showSuccessRejeter = true;
        this.motifRejet = '';

        if (this.campaignId) {
          this.loadCampaignDetail(this.campaignId);
        }

        setTimeout(() => {
          this.showSuccessRejeter = false;
        }, 2000);
      },
      error: (err) => console.error('Erreur rejet', err)
    });
  }
}
