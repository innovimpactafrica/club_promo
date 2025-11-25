import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs';
import { TransfererdonnerSidebarTopbarService } from '../../core/service/transfererdonner-sidebar-topbar.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [NgIf, RouterModule],
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.css']
})
export class TopbarComponent {

  // ✅ Déclarations
  menuOpen = false;
  pageTitle: string = 'Tableau de bord';
  showLogoutPopup = false;

  // ✅ Un seul constructeur propre
  constructor(
    private router: Router,
    private sidebarService: TransfererdonnerSidebarTopbarService
  ) {}

  // ✅ Lifecycle
  ngOnInit(): void {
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

  // ✅ Méthodes du menu
  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  toggleSidebar(): void {
    this.sidebarService.toggle();
  }

  // ✅ Méthodes popup logout
  openLogoutPopup(): void {
    this.showLogoutPopup = true;
  }

  closeLogoutPopup(): void {
    this.showLogoutPopup = false;
  }

  confirmLogout(): void {
    this.showLogoutPopup = false;
    window.location.href = '/auth/login';
  }
}
