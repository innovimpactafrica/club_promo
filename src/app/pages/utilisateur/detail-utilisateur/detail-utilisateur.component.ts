import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { UtilisateurDetail, ApiError } from '../../../core/models/api.models';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-detail-utilisateur',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './detail-utilisateur.component.html',
  styleUrl: './detail-utilisateur.component.css'
})
export class DetailUtilisateurComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly route = inject(ActivatedRoute);

  utilisateur: UtilisateurDetail | null = null;
  isLoading = true;
  errorMessage = '';
  isToggling = false;

  showActivatePopup = false;
  showDeactivatePopup = false;
  showSuccessActivate = false;
  showSuccessDeactivate = false;

  ngOnInit(): void {
    this.route.parent!.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadUser(id);
      }
    });
  }

  private loadUser(id: string): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.userService.getUserById(id).subscribe({
      next: (data: UtilisateurDetail) => {
        this.utilisateur = data;
        this.isLoading = false;
      },
      error: (error: ApiError) => {
        this.errorMessage = error.message || 'Erreur lors du chargement';
        this.isLoading = false;
      }
    });
  }

  getLogoUrl(logo: string | null): string | null {
    if (!logo) return null;
    if (logo.startsWith('http://') || logo.startsWith('https://')) return logo;
    const base = environment.serverUrl;
    return logo.startsWith('/') ? `${base}${logo}` : `${base}/${logo}`;
  }

  getInitials(): string {
    if (!this.utilisateur) return '';
    const name = this.utilisateur.nom_entreprise || this.utilisateur.nom_complet || '';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  openActivate(): void {
    this.showActivatePopup = true;
  }

  closeActivate(): void {
    this.showActivatePopup = false;
  }

  openDeactivate(): void {
    this.showDeactivatePopup = true;
  }

  closeDeactivate(): void {
    this.showDeactivatePopup = false;
  }

  confirmActivate(): void {
    this.showActivatePopup = false;
    this.callToggle(true);
  }

  confirmDeactivate(): void {
    this.showDeactivatePopup = false;
    this.callToggle(false);
  }

  private callToggle(activating: boolean): void {
    if (!this.utilisateur || this.isToggling) return;
    this.isToggling = true;

    this.userService.toggleStatus(this.utilisateur.id).subscribe({
      next: (response) => {
        this.isToggling = false;
        this.utilisateur!.est_actif = response.utilisateur.est_actif;
        this.utilisateur!.statut = response.utilisateur.statut;

        if (activating) {
          this.showSuccessActivate = true;
          setTimeout(() => { this.showSuccessActivate = false; }, 2500);
        } else {
          this.showSuccessDeactivate = true;
          setTimeout(() => { this.showSuccessDeactivate = false; }, 2500);
        }
      },
      error: (error: ApiError) => {
        this.isToggling = false;
        this.errorMessage = error.message || 'Erreur lors de la mise à jour';
      }
    });
  }
}
