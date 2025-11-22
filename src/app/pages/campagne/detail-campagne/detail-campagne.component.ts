import { NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-detail-campagne',
  standalone: true,
  imports: [NgIf, FormsModule, RouterLink],
  templateUrl: './detail-campagne.component.html',
  styleUrl: './detail-campagne.component.css'
})
export class DetailCampagneComponent {
// Etats des popups
showValiderPopup = false;
showRejeterPopup = false;
showSuccessValider = false;
showSuccessRejeter = false;

// Données
motifRejet = '';
selectedCampagne = 'Réduction restaurant 20%';

// Ouvrir popup valider
openValider() {
  this.showValiderPopup = true;
}

// Fermer popup valider
closeValider() {
  this.showValiderPopup = false;
}

// Confirmer validation
confirmValider() {
  this.showValiderPopup = false;
  this.showSuccessValider = true;

  // Auto close success après 2s
  setTimeout(() => {
    this.showSuccessValider = false;
  }, 2000);
}

// Ouvrir popup rejeter
openRejeter() {
  this.showRejeterPopup = true;
}

// Fermer popup rejeter
closeRejeter() {
  this.showRejeterPopup = false;
}

// Confirmer rejet
confirmRejet() {
  if (!this.motifRejet.trim()) {
    alert('Veuillez saisir un motif');
    return;
  }

  this.showRejeterPopup = false;
  this.showSuccessRejeter = true;

  // Reset
  this.motifRejet = '';

  setTimeout(() => {
    this.showSuccessRejeter = false;
  }, 2000);
}

}
