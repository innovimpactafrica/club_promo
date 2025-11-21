import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-detail-utilisateur',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './detail-utilisateur.component.html',
  styleUrl: './detail-utilisateur.component.css'
})
export class DetailUtilisateurComponent {

  // Popup states
  showActivatePopup = false;
  showDeactivatePopup = false;
  showSuccessActivate = false;
  showSuccessDeactivate = false;

  // utilisateur sélectionné
  selectedUser = '';

  // Ouvrir popup activer
  openActivate(userName: string) {
    this.selectedUser = userName;
    this.showActivatePopup = true;
  }

  closeActivate() {
    this.showActivatePopup = false;
  }

  confirmActivate() {
    this.showActivatePopup = false;
    this.showSuccessActivate = true;

    setTimeout(() => {
      this.showSuccessActivate = false;
    }, 2000);
  }

  // Ouvrir popup désactiver
  openDeactivate(userName: string) {
    this.selectedUser = userName;
    this.showDeactivatePopup = true;
  }

  closeDeactivate() {
    this.showDeactivatePopup = false;
  }

  confirmDeactivate() {
    this.showDeactivatePopup = false;
    this.showSuccessDeactivate = true;

    setTimeout(() => {
      this.showSuccessDeactivate = false;
    }, 2000);
  }
}
