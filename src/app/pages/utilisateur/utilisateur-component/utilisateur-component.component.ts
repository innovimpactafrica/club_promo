import { Component, inject, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { ExportService } from '../../../core/services/export.service';
import { Utilisateur } from '../../../core/models/api.models';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-utilisateur-component',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './utilisateur-component.component.html',
  styleUrl: './utilisateur-component.component.css'
})
export class UtilisateurComponentComponent implements OnInit {

  private readonly userService = inject(UserService);
  private readonly exportService = inject(ExportService);

  utilisateurs: Utilisateur[] = [];
  pagination = { page: 1, limit: 10, total: 0, total_pages: 0 };
  isLoading = false;
  searchTerm = '';

  filterStatut = '';
  filterType = '';

  // Modal commercial
  showCreateCommercialModal = false;
  isCreatingCommercial = false;
  createCommercialError = '';
  commercialForm = { nom_complet: '', email: '', telephone: '', taux_commission: 10 };

  get totalUsers(): number { return this.pagination.total; }
  get totalParticuliers(): number { return this.utilisateurs.filter(u => u.type?.toLowerCase() === 'particulier').length; }
  get totalMarchands(): number { return this.utilisateurs.filter(u => u.type?.toLowerCase() === 'marchand').length; }
  get totalCommerciaux(): number { return this.utilisateurs.filter(u => u.type?.toLowerCase() === 'commercial').length; }
  get totalActifs(): number { return this.utilisateurs.filter(u => u.est_actif).length; }

  failedImages = new Set<string>();
  onImageError(userId: string): void { this.failedImages.add(userId); }

  showActivatePopup = false;
  showDeactivatePopup = false;
  showSuccessActivate = false;
  showSuccessDeactivate = false;
  selectedUser = '';
  selectedUserId = '';
  isToggling = false;
  toggleError = '';

  ngOnInit(): void { this.loadUsers(); }

  loadUsers(): void {
    this.isLoading = true;
    this.failedImages.clear();
    this.userService.getUsers({
      page: this.pagination.page,
      limit: this.pagination.limit,
      search: this.searchTerm || undefined,
      statut: this.filterStatut || undefined,
      type: this.filterType || undefined,
    }).subscribe({
      next: (res) => {
        this.utilisateurs = res.utilisateurs;
        this.pagination = res.pagination;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur chargement utilisateurs', err);
        this.isLoading = false;
      }
    });
  }

  onSearch(): void { this.pagination.page = 1; this.loadUsers(); }
  onFilter(): void { this.pagination.page = 1; this.loadUsers(); }
  onPageChange(page: number): void { this.pagination.page = page; this.loadUsers(); }
  get totalPages(): number { return this.pagination.total_pages; }

  getUserLogo(user: Utilisateur): string | null {
    if (!user.logo) return null;
    if (user.logo.startsWith('http://') || user.logo.startsWith('https://')) return user.logo;
    const base = environment.serverUrl;
    return user.logo.startsWith('/') ? `${base}${user.logo}` : `${base}/${user.logo}`;
  }

  getUserInitials(user: Utilisateur): string {
    const name = user.nom_ou_raison_sociale || user.nom_complet || '?';
    const parts = name.trim().split(' ');
    return parts.map(p => p[0]).join('').toUpperCase().slice(0, 2);
  }

  openActivate(userId: string, userName: string) {
    this.selectedUserId = userId;
    this.selectedUser = userName;
    this.toggleError = '';
    this.showActivatePopup = true;
  }

  closeActivate() { this.showActivatePopup = false; }

  confirmActivate() {
    if (!this.selectedUserId || this.isToggling) return;
    this.isToggling = true;
    this.userService.toggleStatus(this.selectedUserId).subscribe({
      next: (res) => {
        const user = this.utilisateurs.find(u => u.id === this.selectedUserId);
        if (user) { user.est_actif = res.utilisateur.est_actif; user.statut = res.utilisateur.statut; }
        this.showActivatePopup = false;
        this.showSuccessActivate = true;
        this.isToggling = false;
        setTimeout(() => { this.showSuccessActivate = false; }, 2500);
      },
      error: (err) => { this.toggleError = err.message || 'Erreur lors de l\'activation'; this.isToggling = false; }
    });
  }

  openDeactivate(userId: string, userName: string) {
    this.selectedUserId = userId;
    this.selectedUser = userName;
    this.toggleError = '';
    this.showDeactivatePopup = true;
  }

  closeDeactivate() { this.showDeactivatePopup = false; }

  confirmDeactivate() {
    if (!this.selectedUserId || this.isToggling) return;
    this.isToggling = true;
    this.userService.toggleStatus(this.selectedUserId).subscribe({
      next: (res) => {
        const user = this.utilisateurs.find(u => u.id === this.selectedUserId);
        if (user) { user.est_actif = res.utilisateur.est_actif; user.statut = res.utilisateur.statut; }
        this.showDeactivatePopup = false;
        this.showSuccessDeactivate = true;
        this.isToggling = false;
        setTimeout(() => { this.showSuccessDeactivate = false; }, 2500);
      },
      error: (err) => { this.toggleError = err.message || 'Erreur lors de la désactivation'; this.isToggling = false; }
    });
  }

  exportToExcel(): void {
    const data = this.utilisateurs.map(u => ({
      nom: u.nom_ou_raison_sociale || u.nom_complet,
      email: u.email,
      telephone: u.telephone,
      type: u.type,
      role: u.role,
      statut: u.est_actif ? 'Actif' : 'Inactif',
      derniere_connexion: u.derniere_connexion ? new Date(u.derniere_connexion).toLocaleDateString('fr-FR') : '',
      cree_le: u.cree_le ? new Date(u.cree_le).toLocaleDateString('fr-FR') : '',
    }));
    this.exportService.exportToExcel(
      data as unknown as Record<string, unknown>[],
      [
        { header: 'Nom / Raison sociale', key: 'nom' },
        { header: 'Email', key: 'email' },
        { header: 'Téléphone', key: 'telephone' },
        { header: 'Type', key: 'type' },
        { header: 'Rôle', key: 'role' },
        { header: 'Statut', key: 'statut' },
        { header: 'Dernière connexion', key: 'derniere_connexion' },
        { header: 'Créé le', key: 'cree_le' },
      ],
      `utilisateurs_${new Date().toISOString().split('T')[0]}`
    );
  }

  openCreateCommercial(): void {
    this.commercialForm = { nom_complet: '', email: '', telephone: '', taux_commission: 10 };
    this.createCommercialError = '';
    this.showCreateCommercialModal = true;
  }

  closeCreateCommercial(): void {
    this.showCreateCommercialModal = false;
    this.createCommercialError = '';
  }

  submitCreateCommercial(): void {
    const { nom_complet, email, telephone, taux_commission } = this.commercialForm;
    if (!nom_complet || !email || !telephone) {
      this.createCommercialError = 'Veuillez remplir tous les champs obligatoires.';
      return;
    }
    this.isCreatingCommercial = true;
    this.createCommercialError = '';
    this.userService.createCommercial({ nom_complet, email, telephone, taux_commission }).subscribe({
      next: () => {
        this.isCreatingCommercial = false;
        this.showCreateCommercialModal = false;
        this.loadUsers();
      },
      error: (err: any) => {
        this.isCreatingCommercial = false;
        this.createCommercialError = err.message || 'Erreur lors de la création';
      }
    });
  }
}
