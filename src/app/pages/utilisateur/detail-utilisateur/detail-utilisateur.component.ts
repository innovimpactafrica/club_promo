import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-detail-utilisateur',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './detail-utilisateur.component.html',
  styleUrl: './detail-utilisateur.component.css'
})
export class DetailUtilisateurComponent {

// ✅ état simulé du compte
  isActive: boolean = true;

  // Nom utilisateur simulé
  selected_User = 'Elegance Beauty Salon';

  // ✅ Activer
  activate() {
    this.isActive = true;
  }

  // ✅ Désactiver
  deactivate() {
    this.isActive = false;
  }



}
