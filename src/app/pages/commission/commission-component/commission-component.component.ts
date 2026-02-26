import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { CommissionService } from '../../../core/services/commission.service';
import { PaymentService } from '../../../core/services/payment.service';
import { ProfileService } from '../../../core/services/profile.service';
import { CommissionStatsResponse, Versement } from '../../../core/models/api.models';
import { environment } from '../../../../environments/environment';

Chart.register(...registerables);

@Component({
  selector: 'app-commission-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './commission-component.component.html',
  styleUrl: './commission-component.component.css'
})
export class CommissionComponentComponent implements OnInit, AfterViewInit {

  private readonly commissionService = inject(CommissionService);
  private readonly paymentService = inject(PaymentService);

  stats: CommissionStatsResponse | null = null;
  versements: Versement[] = [];
  pagination = { page: 1, limit: 10, total: 0, total_pages: 0 };
  isLoading = false;
  isLoadingHistory = false;

  // Recherche et filtre
  searchTerm = '';
  filterStatut = '';

  // Popup confirmation paiement
  showConfirmPopup = false;
  showSuccessPopup = false;
  isValidating = false;
  validationError: string | null = null;

  selectedMerchantId = '';
  selectedMerchant = '';
  selectedAmount = '';

  // Charts
  private lineChart: Chart | undefined;
  private pieChart: Chart | undefined;

  ngOnInit(): void {
    this.loadStats();
    this.loadPaymentHistory();
  }

  ngAfterViewInit(): void {
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  }

  // --- Chargement des données ---

  loadStats(): void {
    this.isLoading = true;
    this.commissionService.getStats().subscribe({
      next: (res) => {
        this.stats = res;
        this.isLoading = false;
        setTimeout(() => {
          this.createLineChart();
          this.createPieChart();
        }, 100);
      },
      error: (err) => {
        console.error('Erreur chargement stats commissions', err);
        this.isLoading = false;
        setTimeout(() => {
          this.createLineChart();
          this.createPieChart();
        }, 100);
      }
    });
  }

  loadPaymentHistory(): void {
    this.isLoadingHistory = true;
    this.paymentService.getPaymentHistory({
      page: this.pagination.page,
      limit: this.pagination.limit,
      search: this.searchTerm || undefined,
      statut: this.filterStatut || undefined
    }).subscribe({
      next: (res) => {
        this.versements = res.versements || [];
        this.pagination.total = res.pagination.total;
        this.pagination.total_pages = res.pagination.total_pages;
        this.isLoadingHistory = false;
      },
      error: (err) => {
        console.error('Erreur chargement historique versements', err);
        this.isLoadingHistory = false;
      }
    });
  }

  // --- Recherche et filtre ---

  onSearch(): void {
    this.pagination.page = 1;
    this.loadPaymentHistory();
  }

  onFilterChange(statut: string): void {
    this.filterStatut = this.filterStatut === statut ? '' : statut;
    this.pagination.page = 1;
    this.loadPaymentHistory();
  }

  // --- Pagination ---

  get totalPages(): number {
    return this.pagination.total_pages || Math.ceil(this.pagination.total / this.pagination.limit);
  }

  nextPage(): void {
    if (this.pagination.page < this.totalPages) {
      this.pagination.page++;
      this.loadPaymentHistory();
    }
  }

  previousPage(): void {
    if (this.pagination.page > 1) {
      this.pagination.page--;
      this.loadPaymentHistory();
    }
  }

  goToPage(page: number): void {
    this.pagination.page = page;
    this.loadPaymentHistory();
  }

  get pages(): number[] {
    const total = this.totalPages;
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    const current = this.pagination.page;
    const start = Math.max(1, current - 2);
    const end = Math.min(total, start + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  // --- Export ---

  onExport(): void {
    this.paymentService.exportPayments().subscribe({
      error: (err) => console.error('Erreur export CSV', err)
    });
  }

  // --- Logo marchand ---

  getMarchandLogoUrl(logo: string | null): string | null {
    return ProfileService.getPhotoUrl(logo);
  }

  // --- Paiement (validation) ---

  openConfirmPopup(v: Versement): void {
    this.selectedMerchantId = v.marchand_id;
    this.selectedMerchant = v.marchand.nom;
    this.selectedAmount = v.montant_a_reverser.toLocaleString('fr-FR') + ' FCFA';
    this.validationError = null;
    this.showConfirmPopup = true;
  }

  closeConfirmPopup(): void {
    this.showConfirmPopup = false;
  }

  confirmPayment(): void {
    if (!this.selectedMerchantId) return;

    this.isValidating = true;
    this.validationError = null;

    this.paymentService.validatePayment(this.selectedMerchantId).subscribe({
      next: () => {
        this.isValidating = false;
        this.showConfirmPopup = false;
        this.showSuccessPopup = true;

        // Recharger les versements et les stats
        this.loadPaymentHistory();
        this.loadStats();

        setTimeout(() => {
          this.showSuccessPopup = false;
        }, 2500);
      },
      error: (err) => {
        this.isValidating = false;
        this.showConfirmPopup = false;
        this.validationError = err.message || 'Erreur lors de la validation du paiement';

        // Recharger au cas où le statut a changé
        this.loadPaymentHistory();

        setTimeout(() => {
          this.validationError = null;
        }, 4000);
      }
    });
  }

  dismissError(): void {
    this.validationError = null;
  }

  // --- Télécharger le reçu ---

  downloadRecu(v: Versement): void {
    const date = v.date_versement
      ? new Date(v.date_versement).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
      : new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

    const ref = v.reversement_id || 'N/A';

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Reçu de versement - ${ref}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Helvetica Neue', Arial, sans-serif; background: #fff; color: #111; padding: 40px; max-width: 600px; margin: auto; }
    .header { text-align: center; margin-bottom: 32px; }
    .header h1 { font-size: 24px; font-weight: 800; color: #008D36; letter-spacing: 1px; }
    .header p { font-size: 13px; color: #666; margin-top: 4px; }
    .badge { display: inline-block; background: #e8f5e9; color: #008D36; font-size: 12px; font-weight: 600; padding: 4px 14px; border-radius: 20px; margin-top: 10px; }
    .divider { border: none; border-top: 1px solid #e5e7eb; margin: 24px 0; }
    .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #9ca3af; margin-bottom: 12px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 8px; }
    .info-item label { font-size: 11px; color: #9ca3af; font-weight: 600; display: block; margin-bottom: 2px; }
    .info-item span { font-size: 14px; color: #111; font-weight: 500; }
    .amounts { background: #f9fafb; border-radius: 12px; padding: 20px; margin: 20px 0; }
    .amount-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
    .amount-row:last-child { border-bottom: none; }
    .amount-row.total { font-weight: 700; font-size: 15px; color: #008D36; padding-top: 12px; }
    .amount-row label { font-size: 13px; color: #374151; }
    .amount-row span { font-size: 13px; font-weight: 600; color: #111; }
    .amount-row.total span { color: #008D36; }
    .footer { text-align: center; margin-top: 40px; font-size: 11px; color: #9ca3af; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>Club Promo</h1>
    <p>Reçu de versement marchand</p>
    <div class="badge">Paiement effectué</div>
  </div>
  <hr class="divider">
  <p class="section-title">Informations du versement</p>
  <div class="info-grid">
    <div class="info-item"><label>Référence</label><span>${ref}</span></div>
    <div class="info-item"><label>Date de versement</label><span>${date}</span></div>
    <div class="info-item"><label>Marchand</label><span>${v.marchand.nom}</span></div>
    <div class="info-item"><label>Campagnes</label><span>${v.campagnes}</span></div>
    <div class="info-item"><label>Coupons utilisés</label><span>${v.coupons.utilises} / ${v.coupons.total} (${v.coupons.pourcentage}%)</span></div>
  </div>
  <hr class="divider">
  <p class="section-title">Détail financier</p>
  <div class="amounts">
    <div class="amount-row"><label>Revenus générés</label><span>${v.revenus.toLocaleString('fr-FR')} FCFA</span></div>
    <div class="amount-row"><label>Commission Club Promo</label><span>${v.commission.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} FCFA</span></div>
    <div class="amount-row total"><label>Montant versé au marchand</label><span>${v.montant_a_reverser.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} FCFA</span></div>
  </div>
  <div class="footer">
    <p>Ce reçu est généré automatiquement par la plateforme Club Promo.</p>
    <p style="margin-top:4px;">Pour toute question, contactez l'administration.</p>
  </div>
  <script>window.onload = function() { window.print(); }<\/script>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=640,height=800');
    if (win) {
      win.document.write(html);
      win.document.close();
    }
  }

  // --- Charts ---

  createLineChart(): void {
    const ctx = document.getElementById('lineChart') as HTMLCanvasElement;
    if (!ctx) return;

    if (this.lineChart) this.lineChart.destroy();

    const evolution = this.stats?.evolution_revenus_paiements || [];
    const labels = evolution.map(e => e.mois);
    const revenus = evolution.map(e => e.revenus);
    const commissions = evolution.map(e => e.commissions);
    const versements = evolution.map(e => e.versements);

    const maxVal = Math.max(...revenus, ...versements, ...commissions, 100);

    this.lineChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Revenus',
            data: revenus,
            borderColor: '#3B82F6',
            backgroundColor: 'transparent',
            pointRadius: 4,
            pointBackgroundColor: 'white',
            pointBorderColor: '#2563EB',
            pointBorderWidth: 2,
            borderWidth: 2,
            tension: 0.3
          },
          {
            label: 'Commissions',
            data: commissions,
            borderColor: '#008D36',
            backgroundColor: 'transparent',
            pointRadius: 4,
            pointBackgroundColor: 'white',
            pointBorderColor: '#008D36',
            pointBorderWidth: 2,
            borderWidth: 2,
            tension: 0.3
          },
          {
            label: 'Versements',
            data: versements,
            borderColor: '#F97316',
            backgroundColor: 'transparent',
            pointRadius: 4,
            pointBackgroundColor: 'white',
            pointBorderColor: '#F97316',
            pointBorderWidth: 2,
            borderWidth: 2,
            tension: 0.3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: true }
        },
        scales: {
          y: {
            min: 0,
            max: Math.ceil(maxVal * 1.2),
            ticks: {
              color: '#666666',
              callback: (value) => (value as number).toLocaleString('fr-FR')
            },
            border: { display: true, color: '#E5E7EB' },
            grid: { color: '#E5E7EB', drawTicks: false }
          },
          x: {
            ticks: { color: '#666666' },
            border: { display: true, color: '#E5E7EB' },
            grid: { display: true, color: '#E5E7EB', drawOnChartArea: true }
          }
        }
      }
    });
  }

  createPieChart(): void {
    const ctx = document.getElementById('pieChart') as HTMLCanvasElement;
    if (!ctx) return;

    if (this.pieChart) this.pieChart.destroy();

    const statuts = this.stats?.statut_paiements || [];
    const labels = statuts.map(s => s.label);
    const data = statuts.map(s => s.nombre);
    const colors = statuts.map(s => {
      if (s.statut === 'paye' || s.statut === 'effectue') return '#008D36';
      if (s.statut === 'en_attente') return '#E94E1B';
      return '#6B7280';
    });

    this.pieChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: { left: 10, right: 50, top: 30, bottom: 30 }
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
          ctx.font = '13px ' + Chart.defaults.font.family;

          data.datasets[0].data.forEach((value: number, index: number) => {
            const arc = meta.data[index];
            const label = data.labels[index];
            const color = data.datasets[0].backgroundColor[index];

            const angle = (arc.startAngle + arc.endAngle) / 3;
            const radius = arc.outerRadius + 25;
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
