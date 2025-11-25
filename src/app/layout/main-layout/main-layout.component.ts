import { Component, HostListener, OnInit } from '@angular/core';
import { SidebarComponent } from "../sidebar/sidebar.component";
import { TopbarComponent } from "../topbar/topbar.component";
import { RouterModule } from "@angular/router";
import { TransfererdonnerSidebarTopbarService } from '../../core/service/transfererdonner-sidebar-topbar.service';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [SidebarComponent, TopbarComponent, RouterModule, NgIf],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent implements OnInit {

  sidebarOpen = window.innerWidth >= 768;
  isMobile = window.innerWidth < 768;

  constructor(private sidebarService: TransfererdonnerSidebarTopbarService) {
    this.sidebarService.open$.subscribe(value => {
      this.sidebarOpen = value;
    });
  }

  ngOnInit() {
    const isMobile = window.innerWidth < 768;
    this.isMobile = isMobile;
    this.sidebarService.set(!isMobile);
  }

  @HostListener('window:resize')
onResize() {
  const width = window.innerWidth;
  const isNowMobile = width < 768;

  // Seulement au moment du changement de mode
  if (isNowMobile !== this.isMobile) {
    if (isNowMobile) {
      this.sidebarService.set(false);
    } else {
      this.sidebarService.set(true);
    }
  }

  this.isMobile = isNowMobile;
}

@HostListener('document:click')
closeSidebarOnOutsideClick() {
  if (this.isMobile && this.sidebarOpen) {
    this.sidebarService.set(false);
  }
}

}
