import { Component, inject, HostListener } from '@angular/core';
import { NgIf } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs';
import { TransfererdonnerSidebarTopbarService } from '../../core/service/transfererdonner-sidebar-topbar.service';
import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { NotificationService } from '../../core/services/notification.service';
import { NotificationPopupComponent } from './notification-popup/notification-popup.component';
import { AdminProfile } from '../../core/models/api.models';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [NgIf, RouterModule, NotificationPopupComponent],
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.css']
})
export class TopbarComponent {

  // ✅ Déclarations
  menuOpen = false;
  notificationsOpen = false;
  pageTitle: string = 'Tableau de bord';
  showLogoutPopup = false;
  profile: AdminProfile | null = null;
  unreadCount = 0;

  // ✅ Services
  private readonly router = inject(Router);
  private readonly sidebarService = inject(TransfererdonnerSidebarTopbarService);
  private readonly authService = inject(AuthService);
  private readonly profileService = inject(ProfileService);
  private readonly notificationService = inject(NotificationService);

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

    this.loadProfile();
    this.loadUnreadCount();

    // S'abonner aux changements de profil (ex: après upload photo dans mon-compte)
    this.profileService.profile$.subscribe((p) => {
      if (p) this.profile = p;
    });
  }

  loadProfile(): void {
    this.profileService.getProfile().subscribe({
      next: (data) => {
        this.profile = data;
      },
      error: (err) => {
        console.error('Erreur chargement profil', err);
      }
    });
  }

  loadUnreadCount(): void {
    this.notificationService.getNotifications({ page: 1, limit: 10 }).subscribe({
      next: (res) => {
        this.unreadCount = res.stats?.non_lues ?? 0;
      },
      error: () => {
        // Erreur silencieuse : ne pas bloquer l'UI si les notifications échouent
        this.unreadCount = 0;
      }
    });
  }

  get photoUrl(): string | null {
    return ProfileService.getPhotoUrl(this.profile?.photo);
  }

  // ✅ Méthodes du menu
  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
    if (this.menuOpen) this.notificationsOpen = false;
  }

  toggleNotifications(): void {
    this.notificationsOpen = !this.notificationsOpen;
    if (this.notificationsOpen) {
      this.menuOpen = false;
    }
  }

  closeNotifications(): void {
    this.notificationsOpen = false;
    // Refresh unread count after closing
    this.loadUnreadCount();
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
    // ✅ Call AuthService.logout() to properly clear token and redirect
    this.authService.logout();
  }

  // ✅ Fermer menus quand on clique en dehors
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-menu-area')) {
      this.menuOpen = false;
      this.notificationsOpen = false;
    }
  }
}
