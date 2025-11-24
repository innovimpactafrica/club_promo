import { NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-page-login-component',
  standalone: true,
  imports: [NgIf, RouterLink],
  templateUrl: './page-login-component.component.html',
  styleUrl: './page-login-component.component.css'
})
export class PageLoginComponentComponent {
showPassword: boolean = false;

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

}
