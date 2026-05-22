import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef, inject, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { FormsModule } from '@angular/forms';
import { CampaignService } from '../../../core/services/campaign.service';
import { DashboardService } from '../../../core/services/dashboard.service';
import { PendingCampaign, CampagneListItem, CategoryStats, CampaignStatusStats } from '../../../core/models/api.models';

Chart.register(...registerables);
@Component({
  selector: 'app-campagne-component',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './campagne-component.component.html',
  styleUrl: './campagne-component.component.css'
})
export class CampagneComponentComponent implements OnInit {
  // Etats des popups
  showValiderPopup = false;
  showRejeterPopup = false;
  showSuccessValider = false;
  showSuccessRejeter = false;

  // Données
  motifRejet = '';
  selectedCampagne = '';
  selectedCampaignId: string | null = null;

  // Ouvrir popup valider
  openValider(campaign?: { id: string; nom: string }) {
    this.selectedCampagne = campaign?.nom ?? '';
    this.selectedCampaignId = campaign?.id ?? null;
    this.showValiderPopup = true;
  }

  // Fermer popup valider
  closeValider() {
    this.showValiderPopup = false;
    this.selectedCampaignId = null;
  }

  // Confirmer validation
  confirmValider() {
    if (!this.selectedCampaignId) return;

    this.campaignService.validateCampaign(this.selectedCampaignId).subscribe({
      next: () => {
        this.showValiderPopup = false;
        this.showSuccessValider = true;
        this.loadPendingCampaigns();
        this.loadCampagnes();
        setTimeout(() => {
          this.showSuccessValider = false;
          this.selectedCampaignId = null;
          this.cdr.detectChanges();
        }, 2000);
      },
      error: (err) => {
        console.error('Erreur validation', err);
      }
    });
  }

  // Ouvrir popup rejeter/bloquer
  openRejeter(campaign?: { id: string; nom: string }) {
    this.selectedCampagne = campaign?.nom ?? '';
    this.selectedCampaignId = campaign?.id ?? null;
    this.showRejeterPopup = true;
  }

  // Fermer popup rejeter
  closeRejeter() {
    this.showRejeterPopup = false;
    this.selectedCampaignId = null;
    this.motifRejet = '';
  }

  // Confirmer blocage
  confirmRejet() {
    if (!this.motifRejet.trim()) {
      alert('Veuillez saisir un motif');
      return;
    }
    if (!this.selectedCampaignId) return;

    this.campaignService.blockCampaign(this.selectedCampaignId, this.motifRejet.trim()).subscribe({
      next: () => {
        this.showRejeterPopup = false;
        this.showSuccessRejeter = true;
        this.motifRejet = '';
        this.loadPendingCampaigns();
        this.loadCampagnes();
        setTimeout(() => {
          this.showSuccessRejeter = false;
          this.selectedCampaignId = null;
          this.cdr.detectChanges();
        }, 2000);
      },
      error: (err) => {
        console.error('Erreur blocage', err);
      }
    });
  }


  private campaignService = inject(CampaignService);
  private dashboardService = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);

  categoryStats: CategoryStats[] = [];
  statutStats: CampaignStatusStats = { validees: 0, en_attente: 0, bloquees: 0, expirees: 0, terminees: 0 };

  pendingCampaigns: PendingCampaign[] = [];
  pagination = {
    page: 1,
    limit: 10,
    total: 0
  };
  isLoading = false;
  error: string | null = null;

  // Campaigns list
  campagnes: CampagneListItem[] = [];
  campagnePagination = { page: 1, limit: 10, total: 0, total_pages: 0 };
  isLoadingCampagnes = false;
  searchTerm = '';
  statutFilter = '';
  failedLogos = new Set<string>();

  getMarchandLogo(c: CampagneListItem): string | null {
    return c.marchand_logo || null;
  }

  onLogoError(id: string): void {
    this.failedLogos.add(id);
  }

  // Stats calculées
  get totalCampagnes(): number { return this.campagnePagination.total; }
  get totalEnAttente(): number { return this.campagnes.filter(c => c.statut === 'en_attente').length; }
  get totalValidees(): number { return this.campagnes.filter(c => c.statut === 'validee' || c.statut === 'active').length; }
  get totalBloquees(): number { return this.campagnes.filter(c => c.statut === 'bloquee').length; }

  ngOnInit(): void {
    this.loadPendingCampaigns();
    this.loadCampagnes();
    this.loadDashboardStats();
  }

  loadDashboardStats(): void {
    this.dashboardService.getDashboard().subscribe({
      next: (res) => {
        this.categoryStats = res.campagnes_par_categorie;
        this.statutStats = res.statut_campagnes;
        this.updateCharts();
      },
      error: (err) => console.error('Erreur chargement stats dashboard', err)
    });
  }

  updateCharts(): void {
    this.createBarChart();
    this.createPieChart();
  }

  ngAfterViewInit(): void {
    // We already call updateCharts in loadDashboardStats, 
    // but we can call it here once as well if needed.
  }

  loadPendingCampaigns() {
    this.isLoading = true;
    this.error = null;

    this.campaignService.getPendingCampaigns(this.pagination.page, this.pagination.limit).subscribe({
      next: (response) => {
        this.pendingCampaigns = response.rows;
        this.pagination = {
          page: response.pagination.page,
          limit: response.pagination.limit,
          total: response.pagination.total
        };
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading pending campaigns', err);
        this.error = 'Erreur lors du chargement des campagnes en attente.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onPageChange(page: number) {
    this.pagination.page = page;
    this.loadPendingCampaigns();
  }

  get totalPages(): number {
    return Math.ceil(this.pagination.total / this.pagination.limit);
  }

  loadCampagnes(): void {
    this.isLoadingCampagnes = true;
    this.failedLogos.clear();
    this.campaignService.getAllCampaigns({
      page: this.campagnePagination.page,
      limit: this.campagnePagination.limit,
      search: this.searchTerm || undefined,
      statut: this.statutFilter || undefined
    }).subscribe({
      next: (res) => {
        this.campagnes = res.campagnes;
        this.campagnePagination = res.pagination;
        this.isLoadingCampagnes = false;
      },
      error: (err) => {
        console.error('Erreur chargement campagnes', err);
        this.isLoadingCampagnes = false;
      }
    });
  }

  onSearchCampagnes(): void {
    this.campagnePagination.page = 1;
    this.loadCampagnes();
  }

  onCampagnePageChange(page: number): void {
    this.campagnePagination.page = page;
    this.loadCampagnes();
  }

  get totalCampagnePages(): number {
    return this.campagnePagination.total_pages;
  }

  getStatutClass(statut: string): string {
    switch (statut) {
      case 'active':
      case 'validee':
        return 'bg-green-100 text-green-700';
      case 'en_attente':
        return 'bg-[#edeeef] text-[#6B7280]';
      case 'bloquee':
        return 'bg-red-100 text-red-600';
      case 'terminee':
        return 'bg-[#edeeef] text-[#003B8D]';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  }

  getStatutDotClass(statut: string): string {
    switch (statut) {
      case 'active':
      case 'validee':
        return 'bg-green-600';
      case 'en_attente':
        return 'bg-[#6B7280]';
      case 'bloquee':
        return 'bg-red-600';
      case 'terminee':
        return 'bg-[#003B8D]';
      default:
        return 'bg-gray-500';
    }
  }

  getStatutLabel(statut: string): string {
    switch (statut) {
      case 'active': return 'Active';
      case 'validee': return 'Validée';
      case 'en_attente': return 'En attente';
      case 'bloquee': return 'Bloquée';
      case 'terminee': return 'Terminée';
      default: return statut;
    }
  }

  getReductionLabel(campagne: CampagneListItem): string {
    if (campagne.type_reduction === 'pourcentage') {
      return `-${campagne.valeur_reduction}%`;
    }
    return `-${campagne.valeur_reduction} FCFA`;
  }


  createBarChart() {
    const canvas = document.getElementById('barChart') as HTMLCanvasElement;
    if (!canvas) return;

    // Destory previous chart if exists to avoid reuse issues
    const existingChart = Chart.getChart(canvas);
    if (existingChart) existingChart.destroy();

    const labels = this.categoryStats.length > 0
      ? this.categoryStats.map(s => s.categorie)
      : ['Restaurant', 'Beauté', 'Sport', 'Alimentaire'];

    const dataValues = this.categoryStats.length > 0
      ? this.categoryStats.map(s => s.nombre)
      : [0, 0, 0, 0];

    new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Campagnes',
            data: dataValues,
            backgroundColor: '#008D36',
            borderSkipped: false
          }
        ]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        scales: {
          x: {
            ticks: {
              color: '#4B5563',
              font: {
                family: 'Geist, sans-serif',
                size: 13
              }
            },
            grid: { display: false },
            border: { display: false }
          },

          y: {
            min: 0,
            ticks: {
              color: '#4B5563',
              font: {
                family: 'Geist, sans-serif',
                size: 12
              }
            },
            grid: {
              color: '#D1D5DB',
              lineWidth: 1,
              tickBorderDash: [4, 4],
              drawTicks: true,
              tickLength: 4
            },
            border: { display: false }
          }
        },

        plugins: {
          legend: { display: false }
        }
      }
    });
  }






  createPieChart() {
    const ctx = document.getElementById('pieChart') as HTMLCanvasElement;
    if (!ctx) return;

    const existingChart = Chart.getChart(ctx);
    if (existingChart) existingChart.destroy();

    const pieData = [
      this.statutStats.en_attente,
      this.statutStats.validees,
      this.statutStats.bloquees,
      this.statutStats.expirees,
      this.statutStats.terminees,
    ];

    new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['En attente', 'Validées', 'Bloquées', 'Expirées', 'Terminées'],
        datasets: [
          {
            data: pieData,
            backgroundColor: [
              '#EAB308', // En attente (jaune)
              '#008D36', // Validées (vert)
              '#EF4444', // Bloquées (rouge)
              '#6B7280', // Expirées (gris)
              '#3B82F6', // Terminées (bleu)
            ],
            borderColor: '#ffffff',
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        rotation: -Math.PI / 2,
        layout: {
          padding: {
            left: 60,
            right: 60,
            top: 40,
            bottom: 40
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        }
      },
      plugins: [{
        id: 'customLabels',
        afterDatasetsDraw(chart: any) {
          const { ctx, data } = chart;
          const meta = chart.getDatasetMeta(0);

          ctx.save();
          ctx.font = 'bold 12px ' + Chart.defaults.font.family;

          data.datasets[0].data.forEach((value: number, index: number) => {
            if (value === 0) return; // Ne pas afficher les segments vides
            const arc = meta.data[index];
            const label = data.labels[index];
            const color = data.datasets[0].backgroundColor[index];

            const angle = (arc.startAngle + arc.endAngle) / 2;
            const radius = arc.outerRadius + 32;
            const x = arc.x + Math.cos(angle) * radius;
            const y = arc.y + Math.sin(angle) * radius;

            ctx.textAlign = x > arc.x ? 'left' : 'right';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = color;
            ctx.fillText(`${label}: ${value}`, x, y);
          });

          ctx.restore();
        }
      }]
    });
  }

}
