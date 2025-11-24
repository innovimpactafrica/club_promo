import { Component, HostListener } from '@angular/core';
import { NgIf } from '@angular/common';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterModule } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [NgIf,RouterModule],
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.css']
})
export class TopbarComponent {

  menuOpen = false;

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    const insideMenu = (event.target as HTMLElement).closest('.user-menu-area');
    if (!insideMenu) this.menuOpen = false;
  }


pageTitle: string = 'Tableau de bord';

  constructor(private router: Router) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        let route = this.router.routerState.root;
        while (route.firstChild) {
          route = route.firstChild;
        }

        const title = route.snapshot.data['title'];
        this.pageTitle = title || '...';
      });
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
