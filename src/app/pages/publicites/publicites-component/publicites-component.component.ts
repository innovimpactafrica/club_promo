import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { Publicite, PubliciteListResponse } from '../../../core/models/api.models';
import { PubliciteService } from '../../../core/services/publicite.service';

@Component({
  selector: 'app-publicites-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './publicites-component.component.html',
})
export class PublicitesComponentComponent implements OnInit {
  private publiciteService = inject(PubliciteService);
  private cdr = inject(ChangeDetectorRef);

  publicites: Publicite[] = [];
  isLoading = false;
  errorMessage = '';

  pagination = { page: 1, limit: 10, total: 0, total_pages: 0 };
  searchTerm = '';

  get totalPublicites() { return this.pagination.total; }
  get totalActives() { return this.publicites.filter(p => p.est_active && !this.isExpired(p.date_fin)).length; }
  get totalExpirees() { return this.publicites.filter(p => this.isExpired(p.date_fin)).length; }
  get totalInactives() { return this.publicites.filter(p => !p.est_active).length; }

  // Modal states
  showCreateModal = false;
  showEditModal = false;
  showDeleteModal = false;
  showRenewModal = false;
  showSuccessModal = false;
  successMessage = '';

  selectedPublicite: Publicite | null = null;

  // Form data
  formData = { label: '', action_text: '', action_url: '', couleur: 'jaune', date_fin: '' };
  renewDateFin = '';
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  isSubmitting = false;

  couleurs = [
    { value: 'jaune', label: 'Jaune' },
    { value: 'bleue', label: 'Bleue' },
    { value: 'vert', label: 'Vert' },
    { value: 'rouge', label: 'Rouge' },
    { value: 'orange', label: 'Orange' },
    { value: 'noir', label: 'Noir' },
    { value: 'violet', label: 'Violet' },
  ];

  ngOnInit(): void {
    this.loadPublicites();
  }

  loadPublicites(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.publiciteService.getAll({
      page: this.pagination.page,
      limit: this.pagination.limit,
      search: this.searchTerm || undefined,
    }).subscribe({
      next: (res: PubliciteListResponse) => {
        this.publicites = res.publicites;
        this.pagination = { ...this.pagination, ...res.pagination };
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.errorMessage = err.message || 'Erreur de chargement';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onSearch(): void {
    this.pagination.page = 1;
    this.loadPublicites();
  }

  onPageChange(page: number): void {
    if (page < 1 || page > this.pagination.total_pages) return;
    this.pagination.page = page;
    this.loadPublicites();
  }

  getLogoUrl(logo: string): string {
    if (!logo) return '';
    if (logo.startsWith('http://') || logo.startsWith('https://')) return logo;
    const base = environment.serverUrl;
    return logo.startsWith('/') ? `${base}${logo}` : `${base}/${logo}`;
  }

  getCouleurClass(couleur: string): string {
    const map: Record<string, string> = {
      jaune: 'bg-yellow-100 text-yellow-700',
      bleue: 'bg-blue-100 text-blue-700',
      vert: 'bg-green-100 text-green-700',
      rouge: 'bg-red-100 text-red-700',
      orange: 'bg-orange-100 text-orange-700',
      noir: 'bg-gray-200 text-gray-700',
      violet: 'bg-purple-100 text-purple-700',
    };
    return map[couleur] || 'bg-gray-100 text-gray-600';
  }

  getCouleurDotClass(couleur: string): string {
    const map: Record<string, string> = {
      jaune: 'bg-yellow-500',
      bleue: 'bg-blue-500',
      vert: 'bg-green-500',
      rouge: 'bg-red-500',
      orange: 'bg-orange-500',
      noir: 'bg-gray-700',
      violet: 'bg-purple-500',
    };
    return map[couleur] || 'bg-gray-400';
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('fr-FR');
  }

  isExpired(dateStr: string): boolean {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date();
  }

  getStatutClass(pub: Publicite): string {
    if (!pub.est_active) return 'bg-gray-100 text-gray-500';
    if (this.isExpired(pub.date_fin)) return 'bg-red-100 text-red-600';
    return 'bg-green-100 text-green-700';
  }

  getStatutDotClass(pub: Publicite): string {
    if (!pub.est_active) return 'bg-gray-400';
    if (this.isExpired(pub.date_fin)) return 'bg-red-500';
    return 'bg-green-500';
  }

  getStatutLabel(pub: Publicite): string {
    if (!pub.est_active) return 'Inactive';
    if (this.isExpired(pub.date_fin)) return 'Expirée';
    return 'Active';
  }

  // CREATE
  openCreate(): void {
    this.formData = { label: '', action_text: '', action_url: '', couleur: 'jaune', date_fin: '' };
    this.selectedFile = null;
    this.previewUrl = null;
    this.errorMessage = '';
    this.showCreateModal = true;
  }

  closeCreate(): void {
    this.showCreateModal = false;
    this.errorMessage = '';
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      this.selectedFile = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.previewUrl = e.target?.result as string;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  submitCreate(): void {
    if (!this.formData.label || !this.formData.couleur || !this.formData.date_fin || !this.selectedFile) {
      this.errorMessage = 'Veuillez remplir tous les champs obligatoires et ajouter un logo.';
      return;
    }
    this.isSubmitting = true;
    this.errorMessage = '';
    const fd = new FormData();
    fd.append('label', this.formData.label);
    if (this.formData.action_text) fd.append('action_text', this.formData.action_text);
    if (this.formData.action_url) fd.append('action_url', this.formData.action_url);
    fd.append('couleur', this.formData.couleur);
    fd.append('date_fin', new Date(this.formData.date_fin).toISOString());
    fd.append('logo', this.selectedFile);

    this.publiciteService.create(fd).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showCreateModal = false;
        this.successMessage = 'Publicité créée avec succès !';
        this.showSuccessModal = true;
        this.loadPublicites();
        setTimeout(() => { this.showSuccessModal = false; this.cdr.detectChanges(); }, 3000);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.isSubmitting = false;
        this.errorMessage = err.message || 'Erreur lors de la création';
        this.cdr.detectChanges();
      }
    });
  }

  // EDIT
  openEdit(pub: Publicite): void {
    this.selectedPublicite = pub;
    this.formData = {
      label: pub.label,
      action_text: pub.action_text,
      action_url: pub.action_url,
      couleur: pub.couleur,
      date_fin: pub.date_fin ? pub.date_fin.substring(0, 10) : '',
    };
    this.selectedFile = null;
    this.previewUrl = this.getLogoUrl(pub.logo);
    this.errorMessage = '';
    this.showEditModal = true;
  }

  closeEdit(): void {
    this.showEditModal = false;
    this.selectedPublicite = null;
    this.errorMessage = '';
  }

  submitEdit(): void {
    if (!this.selectedPublicite || !this.formData.label) {
      this.errorMessage = 'Veuillez remplir tous les champs obligatoires.';
      return;
    }
    this.isSubmitting = true;
    this.errorMessage = '';
    const fd = new FormData();
    fd.append('label', this.formData.label);
    if (this.formData.action_text !== undefined) fd.append('action_text', this.formData.action_text);
    if (this.formData.action_url !== undefined) fd.append('action_url', this.formData.action_url);
    fd.append('couleur', this.formData.couleur);
    fd.append('date_fin', new Date(this.formData.date_fin).toISOString());
    if (this.selectedFile) {
      fd.append('logo', this.selectedFile);
    }

    this.publiciteService.update(this.selectedPublicite.id, fd).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showEditModal = false;
        this.selectedPublicite = null;
        this.successMessage = 'Publicité modifiée avec succès !';
        this.showSuccessModal = true;
        this.loadPublicites();
        setTimeout(() => { this.showSuccessModal = false; this.cdr.detectChanges(); }, 3000);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.isSubmitting = false;
        this.errorMessage = err.message || 'Erreur lors de la modification';
        this.cdr.detectChanges();
      }
    });
  }

  // DELETE
  openDelete(pub: Publicite): void {
    this.selectedPublicite = pub;
    this.showDeleteModal = true;
  }

  closeDelete(): void {
    this.showDeleteModal = false;
    this.selectedPublicite = null;
  }

  confirmDelete(): void {
    if (!this.selectedPublicite) return;
    this.isSubmitting = true;
    this.publiciteService.delete(this.selectedPublicite.id).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showDeleteModal = false;
        this.selectedPublicite = null;
        this.successMessage = 'Publicité supprimée avec succès !';
        this.showSuccessModal = true;
        this.loadPublicites();
        setTimeout(() => { this.showSuccessModal = false; this.cdr.detectChanges(); }, 3000);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.isSubmitting = false;
        this.errorMessage = err.message || 'Erreur lors de la suppression';
        this.showDeleteModal = false;
        this.cdr.detectChanges();
      }
    });
  }

  // RENEW
  openRenew(pub: Publicite): void {
    this.selectedPublicite = pub;
    this.renewDateFin = '';
    this.errorMessage = '';
    this.showRenewModal = true;
  }

  closeRenew(): void {
    this.showRenewModal = false;
    this.selectedPublicite = null;
    this.errorMessage = '';
  }

  confirmRenew(): void {
    if (!this.selectedPublicite || !this.renewDateFin) {
      this.errorMessage = 'Veuillez saisir une nouvelle date de fin.';
      return;
    }
    this.isSubmitting = true;
    this.errorMessage = '';
    this.publiciteService.renew(this.selectedPublicite.id, new Date(this.renewDateFin).toISOString()).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showRenewModal = false;
        this.selectedPublicite = null;
        this.successMessage = 'Publicité renouvelée avec succès !';
        this.showSuccessModal = true;
        this.loadPublicites();
        setTimeout(() => { this.showSuccessModal = false; this.cdr.detectChanges(); }, 3000);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.isSubmitting = false;
        this.errorMessage = err.message || 'Erreur lors du renouvellement';
        this.cdr.detectChanges();
      }
    });
  }
}
