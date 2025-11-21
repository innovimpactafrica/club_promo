import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TransfererdonnerSidebarTopbarService {

  // ✅ Etat du sidebar (ouvert / fermé)
  private sidebarState = new BehaviorSubject<boolean>(true);

  // Observable pour écouter les changements
  sidebarState$ = this.sidebarState.asObservable();

  // ✅ Ouvrir / fermer le sidebar
  toggleSidebar() {
    this.sidebarState.next(!this.sidebarState.value);
  }

  // ✅ Forcer ouverture
  openSidebar() {
    this.sidebarState.next(true);
  }

  // ✅ Forcer fermeture
  closeSidebar() {
    this.sidebarState.next(false);
  }
}
