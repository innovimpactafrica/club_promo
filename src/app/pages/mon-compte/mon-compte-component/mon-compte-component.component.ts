
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProfileService } from '../../../core/services/profile.service';
import { AdminProfile } from '../../../core/models/api.models';

@Component({
  selector: 'app-mon-compte-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mon-compte-component.component.html',
  styleUrl: './mon-compte-component.component.css'
})
export class MonCompteComponentComponent implements OnInit {

  private readonly profileService = inject(ProfileService);

  profile: AdminProfile | null = null;
  activeTab = 'infos';
  // Champs profil
  nom_complet = '';
  email = '';
  telephone = '';

  // Paramètres plateforme
  parametres: Record<string, number> = {};
  parametresDescriptions: Record<string, string> = {};
  isLoadingParametres = false;
  isSavingParametres = false;
  showParametresSuccess = false;
  showParametresError = false;
  parametresErrorMessage = '';

  // États profil
  isLoading = false;
  isSaving = false;
  isUploadingPhoto = false;
  showSuccess = false;
  showError = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadProfile();
    this.loadParametres();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.profileService.getProfile().subscribe({
      next: (data) => {
        this.profile = data;
        this.nom_complet = data.nom_complet;
        this.email = data.email;
        this.telephone = data.telephone;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur chargement profil', err);
        this.isLoading = false;
      }
    });
  }

  loadParametres(): void {
    this.isLoadingParametres = true;
    this.profileService.getParametres().subscribe({
      next: (data) => {
        this.parametresDescriptions = data.descriptions || {};
        // Uniquement les 3 paramètres métier visibles
        const keys = ['commission_taux', 'frais_adhesion_particulier', 'frais_adhesion_marchand'];
        keys.forEach(k => { if (data[k] !== undefined) this.parametres[k] = data[k]; });
        this.isLoadingParametres = false;
      },
      error: () => { this.isLoadingParametres = false; }
    });
  }

  get parametresKeys(): string[] {
    return Object.keys(this.parametres);
  }

  getLabel(key: string): string {
    const labels: Record<string, string> = {
      commission_taux: 'Commission plateforme (%)',
      frais_adhesion_particulier: 'Frais adhésion particulier (FCFA)',
      frais_adhesion_marchand: 'Frais adhésion marchand (FCFA)',
      coupon_price_rate: 'Taux prix coupon (%)',
      coupon_price_cap: 'Plafond prix coupon (FCFA)',
    };
    return labels[key] || key;
  }

  isPercent(key: string): boolean {
    return key === 'commission_taux' || key === 'coupon_price_rate';
  }

  onSaveParametres(): void {
    this.isSavingParametres = true;
    this.showParametresSuccess = false;
    this.showParametresError = false;

    this.profileService.updateParametres(this.parametres).subscribe({
      next: () => {
        this.isSavingParametres = false;
        this.showParametresSuccess = true;
        setTimeout(() => this.showParametresSuccess = false, 3000);
      },
      error: (err) => {
        this.isSavingParametres = false;
        this.showParametresError = true;
        this.parametresErrorMessage = err.message || 'Erreur lors de la mise à jour';
        setTimeout(() => this.showParametresError = false, 3000);
      }
    });
  }

  get photoUrl(): string | null {
    return ProfileService.getPhotoUrl(this.profile?.photo);
  }

  onSubmit(): void {
    this.isSaving = true;
    this.showSuccess = false;
    this.showError = false;

    this.profileService.updateProfile({
      nom_complet: this.nom_complet,
      email: this.email,
      telephone: this.telephone
    }).subscribe({
      next: (data) => {
        this.profile = data;
        this.isSaving = false;
        this.showSuccess = true;
        setTimeout(() => this.showSuccess = false, 3000);
      },
      error: (err) => {
        this.isSaving = false;
        this.showError = true;
        this.errorMessage = err.message || 'Erreur lors de la mise à jour';
        setTimeout(() => this.showError = false, 3000);
      }
    });
  }

  onCancel(): void {
    if (this.profile) {
      this.nom_complet = this.profile.nom_complet;
      this.email = this.profile.email;
      this.telephone = this.profile.telephone;
    }
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file = input.files[0];
    this.isUploadingPhoto = true;

    this.profileService.updatePhoto(file).subscribe({
      next: () => {
        this.profileService.getProfile().subscribe({
          next: (data) => { this.profile = data; this.isUploadingPhoto = false; },
          error: () => { this.isUploadingPhoto = false; }
        });
      },
      error: (err) => {
        console.error('Erreur upload photo', err);
        this.isUploadingPhoto = false;
        this.showError = true;
        this.errorMessage = err.message || "Erreur lors de l'upload de la photo";
        setTimeout(() => this.showError = false, 3000);
      }
    });
  }

  get initials(): string {
    if (!this.nom_complet) return '?';
    const parts = this.nom_complet.trim().split(' ');
    return parts.map(p => p[0]).join('').toUpperCase().slice(0, 2);
  }
}
