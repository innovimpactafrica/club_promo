import { Component, HostListener, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [NgIf, RouterLink, RouterLinkActive,],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {

  private readonly authService = inject(AuthService);

  showLogoutPopup = false;

  // ouvrir le popup
  openLogoutPopup() {
    this.showLogoutPopup = true;
  }

  // fermer le popup
  closeLogoutPopup() {
    this.showLogoutPopup = false;
  }

  // confirmer la déconnexion
  confirmLogout() {
    this.showLogoutPopup = false;
    // ✅ Call AuthService.logout() to properly clear token and redirect
    this.authService.logout();
  }



}
