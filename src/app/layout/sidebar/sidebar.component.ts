import { Component, HostListener } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [NgIf, RouterLink, RouterLinkActive,],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {

  open = false;
  isDesktop = window.innerWidth >= 1024;

  constructor() {
    if (this.isDesktop) {
      this.open = true; // always open on PC
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.isDesktop = window.innerWidth >= 1024;
    this.open = this.isDesktop;
  }












  showLogoutPopup = false;

// ouvrir la popup
openLogoutPopup() {
  this.showLogoutPopup = true;
}

// fermer la popup
closeLogoutPopup() {
  this.showLogoutPopup = false;
}

// confirmer la déconnexion
confirmLogout() {
  this.showLogoutPopup = false;

  // 👉 ici plus tard tu pourras appeler ton service logout
  // pour l’instant on simule le retour vers login
  window.location.href = '/auth/login';
}



}
