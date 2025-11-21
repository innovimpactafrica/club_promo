import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-utilisateur-component',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './utilisateur-component.component.html',
  styleUrl: './utilisateur-component.component.css'
})
export class UtilisateurComponentComponent {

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
