import { Component, AfterViewInit, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../../core/services/dashboard.service';
import { DashboardResponse } from '../../../core/models/api.models';

Chart.register(...registerables);

@Component({
  selector: 'app-tableau-de-bord-component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tableau-de-bord-component.component.html',
  styleUrl: './tableau-de-bord-component.component.css'
})
export class TableauDeBordComponentComponent implements AfterViewInit, OnInit {

  private dashboardService = inject(DashboardService);
  dashboardData: DashboardResponse | null = null;
  isLoading = true;
  error: string | null = null;

  // Chart instances to update them later if needed, or destroy them
  lineChart: Chart | undefined;
  pieChart: Chart | undefined;
  barChart: Chart | undefined;

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngAfterViewInit(): void {
    // Charts will be created after data is loaded
  }



  // Pagination
  currentPage = 1;
  itemsPerPage = 5;

  private cdr = inject(ChangeDetectorRef);

  get paginatedActivities() {
    if (!this.dashboardData || !this.dashboardData.activite_recente) return [];
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.dashboardData.activite_recente.slice(startIndex, startIndex + this.itemsPerPage);
  }

  get totalPages() {
    if (!this.dashboardData || !this.dashboardData.activite_recente) return 0;
    return Math.ceil(this.dashboardData.activite_recente.length / this.itemsPerPage);
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  loadDashboardData() {
    this.isLoading = true;
    this.dashboardService.getDashboard().subscribe({
      next: (data) => {
        console.log('Dashboard Data:', JSON.stringify(data, null, 2));
        this.dashboardData = data;
        this.isLoading = false;

        // Force view update so *ngIf renders the canvas elements
        this.cdr.detectChanges();

        // Init charts after data is available and view is updated
        setTimeout(() => {
          this.createLineChart();
          this.createPieChart();
          this.createBarChart();
        }, 100);
      },
      error: (err) => {
        console.error('Error loading dashboard data', err);
        this.error = 'Impossible de charger les données du tableau de bord.';
        this.isLoading = false;
      }
    });
  }

  // Helper for activity icons/colors
  getActivityIcon(type: string): string {
    return '';
  }

  getActivityColor(type: string): string {
    switch (type) {
      case 'utilisateur_inscrit': return 'bg-blue-100 text-blue-600';
      case 'campagne_validee': return 'bg-green-100 text-green-600';
      case 'paiement_effectue': return 'bg-green-100 text-green-600';
      case 'campagne_bloquee': return 'bg-red-100 text-red-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  }

  // 📌 GRAPH 1 — Évolution des revenus
  createLineChart() {
    if (!this.dashboardData || !this.dashboardData.evolution_revenus) return;

    if (this.lineChart) this.lineChart.destroy();

    const ctx = document.getElementById('lineChart') as HTMLCanvasElement;
    if (!ctx) {
      console.error('Line chart canvas not found');
      return;
    }

    const labels = this.dashboardData.evolution_revenus.map(item => item.mois);
    const revenusData = this.dashboardData.evolution_revenus.map(item => item.revenus);
    const commissionsData = this.dashboardData.evolution_revenus.map(item => item.commissions);

    this.lineChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Revenus',
            data: revenusData,
            borderColor: '#10B981',
            backgroundColor: '#008D36',
            pointRadius: 4,
            pointBackgroundColor: 'white',
            pointBorderColor: '#10B981',
            borderWidth: 2,
            tension: 0.3
          },
          {
            label: 'Commissions',
            data: commissionsData,
            borderColor: '#3B82F6',
            backgroundColor: '#2563EB',
            pointRadius: 4,
            pointBackgroundColor: 'white',
            pointBorderColor: '#3B82F6',
            borderWidth: 2,
            tension: 0.3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#666666',
              font: { family: 'Geist', size: 13 },
              callback: (value) => value.toLocaleString()
            },
            border: { color: '', width: 1 },
            grid: {
              color: '#D1D5DB',
              lineWidth: 1,
              drawTicks: true,
              tickLength: 4
            }
          },
          x: {
            ticks: {
              color: '#666666',
              font: { family: 'Geist', size: 12 }
            },
            border: { color: '#000', width: 1 },
            grid: {
              color: '#D1D5DB',
              lineWidth: 1,
              drawTicks: false
            }
          }
        }
      }
    });
  }

  createBarChart() {
    if (!this.dashboardData || !this.dashboardData.campagnes_par_categorie) return;

    if (this.barChart) this.barChart.destroy();

    const ctx = document.getElementById('barChart') as HTMLCanvasElement;
    if (!ctx) {
      console.error('Bar chart canvas not found');
      return;
    }

    const categories = this.dashboardData.campagnes_par_categorie;
    const labels = categories.map(c => c.categorie);
    const data = categories.map(c => c.nombre);

    this.barChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Campagnes',
            data: data,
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
              font: { family: 'Geist, sans-serif', size: 12 }
            },
            grid: { display: false },
            border: { color: '#000', width: 1 }
          },
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
              color: '#4B5563',
              font: { family: 'Geist, sans-serif', size: 12 }
            },
            grid: {
              color: '#D1D5DB',
              lineWidth: 1,
              tickBorderDash: [4, 4],
              drawTicks: true,
              tickLength: 4
            },
            border: { color: '#000', width: 1 }
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  createPieChart() {
    if (!this.dashboardData || !this.dashboardData.statut_campagnes) return;

    if (this.pieChart) this.pieChart.destroy();

    const ctx = document.getElementById('pieChart') as HTMLCanvasElement;
    if (!ctx) {
      console.error('Pie chart canvas not found');
      return;
    }

    const stats = this.dashboardData.statut_campagnes;

    this.pieChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Validées', 'Bloquées', 'En attente', 'Expirées', 'Terminées'],
        datasets: [
          {
            data: [stats.validees, stats.bloquees, stats.en_attente, stats.expirees, stats.terminees],
            backgroundColor: ['#008D36', '#EF4444', '#EAB308', '#6B7280', '#3B82F6'],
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
          padding: { left: 20, right: 20, top: 20, bottom: 20 }
        },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: true }
        }
      },
      plugins: [{
        id: 'customLabels',
        afterDatasetsDraw(chart: any) {
          const { ctx, data } = chart;
          const meta = chart.getDatasetMeta(0);
          ctx.save();
          ctx.font = '12px ' + Chart.defaults.font.family;

          data.datasets[0].data.forEach((value: number, index: number) => {
            if (value === 0) return;

            const arc = meta.data[index];
            const label = data.labels[index];
            const color = data.datasets[0].backgroundColor[index];

            // Manual calculation for center point
            const angle = (arc.startAngle + arc.endAngle) / 2;
            const radius = arc.outerRadius + 30; // Push label outside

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
