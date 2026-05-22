import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, inject, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { CommissionService } from '../../../core/services/commission.service';
import { PaymentService } from '../../../core/services/payment.service';
import { ProfileService } from '../../../core/services/profile.service';
import { FinanceService } from '../../../core/services/finance.service';
import { CommissionStatsResponse, Versement, FinanceParCampagneResponse } from '../../../core/models/api.models';
import { environment } from '../../../../environments/environment';

Chart.register(...registerables);

@Component({
  selector: 'app-commission-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './commission-component.component.html',
  styleUrl: './commission-component.component.css'
})
export class CommissionComponentComponent implements OnInit, AfterViewInit, OnDestroy {

  private readonly commissionService = inject(CommissionService);
  private readonly paymentService = inject(PaymentService);
  private readonly financeService = inject(FinanceService);

  // ─── Onglet actif ───────────────────────────────────────────
  activeTab: 'marchands' | 'campagnes' | 'historique' = 'marchands';

  // ─── Stats générales ────────────────────────────────────────
  stats: CommissionStatsResponse | null = null;
  isLoading = false;

  // ─── Onglet Marchands ────────────────────────────────────────
  versements: Versement[] = [];
  pagination = { page: 1, limit: 10, total: 0, total_pages: 0 };
  isLoadingMarchands = false;
  searchTerm = '';
  filterStatut = '';

  // ─── Onglet Campagnes ────────────────────────────────────────
  campagnes: FinanceParCampagneResponse | null = null;
  isLoadingCampagnes = false;
  searchCampagne = '';
  pageCampagne = 1;

  // ─── Onglet Historique des versements ───────────────────────
  historique: any[] = [];
  isLoadingHistorique = false;
  searchHistorique = '';
  statutHistorique = '';
  pageHistorique = 1;
  paginationHistorique = { total: 0, total_pages: 0 };

  // ─── Erreurs globales ────────────────────────────────────────
  validationError: string | null = null;
  showSuccessPopup = false;

  // ─── Modal versement enrichi ─────────────────────────────────
  showVersementModal = false;
  isValidating = false;
  selectedMerchantId = '';
  selectedMerchant = '';
  montantMaxVersement = 0;
  // Formulaire du modal
  versementMontant: number | null = null;
  versementEstTotal = true;
  versementReference = '';
  versementNotes = '';
  versementFichier: File | null = null;
  versementFichierPreview: string | null = null;
  versementFichierNom = '';

  // ─── Auto-refresh ─────────────────────────────────────────────
  private refreshInterval: ReturnType<typeof setInterval> | null = null;

  // ─── Charts ──────────────────────────────────────────────────
  private lineChart: Chart | undefined;
  private pieChart: Chart | undefined;

  ngOnInit(): void {
    this.loadStats();
    this.loadMarchands();
    // Rafraîchissement automatique toutes les 30s pour détecter les nouveaux paiements
    this.refreshInterval = setInterval(() => {
      if (!this.showVersementModal) {
        this.loadMarchands();
        this.loadStats();
      }
    }, 30000);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  }

  ngAfterViewInit(): void {
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  }

  // ─── Navigation onglets ──────────────────────────────────────

  setTab(tab: 'marchands' | 'campagnes' | 'historique'): void {
    this.activeTab = tab;
    if (tab === 'campagnes' && !this.campagnes) this.loadCampagnes();
    if (tab === 'historique' && !this.historique.length) this.loadHistorique();
  }

  // ─── Chargement stats ────────────────────────────────────────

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
      }
    });
  }

  // ─── Onglet Marchands ────────────────────────────────────────

  loadMarchands(): void {
    this.isLoadingMarchands = true;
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
        this.isLoadingMarchands = false;
      },
      error: (err) => {
        console.error('Erreur chargement historique versements', err);
        this.isLoadingMarchands = false;
      }
    });
  }

  onSearchMarchands(): void {
    this.pagination.page = 1;
    this.loadMarchands();
  }

  onFilterMarchands(statut: string): void {
    this.filterStatut = this.filterStatut === statut ? '' : statut;
    this.pagination.page = 1;
    this.loadMarchands();
  }

  // ─── Onglet Campagnes ────────────────────────────────────────

  loadCampagnes(): void {
    this.isLoadingCampagnes = true;
    this.financeService.getParCampagne(this.pageCampagne, 10, this.searchCampagne || undefined).subscribe({
      next: (res) => {
        this.campagnes = res;
        this.isLoadingCampagnes = false;
      },
      error: (err) => {
        console.error('Erreur chargement campagnes', err);
        this.isLoadingCampagnes = false;
      }
    });
  }

  get cartesLabel(): string {
    const aReverser = this.stats?.cartes?.a_reverser?.valeur;
    const fraisTouchpay = this.stats?.cartes?.frais_touchpay?.valeur;

    if (aReverser == null || fraisTouchpay == null) return '0 FCFA';

    const resultat = aReverser - fraisTouchpay;
    return `${resultat.toLocaleString('fr-FR')} FCFA`;
  }

  onSearchCampagnes(): void {
    this.pageCampagne = 1;
    this.loadCampagnes();
  }

  // ─── Onglet Historique ───────────────────────────────────────

  loadHistorique(): void {
    this.isLoadingHistorique = true;
    this.financeService.getReversements(
      this.pageHistorique, 10,
      this.searchHistorique || undefined,
      this.statutHistorique || undefined
    ).subscribe({
      next: (res: any) => {
        this.historique = res.versements || res.reversements || [];
        this.paginationHistorique.total = res.pagination?.total || 0;
        this.paginationHistorique.total_pages = res.pagination?.total_pages || 0;
        this.isLoadingHistorique = false;
      },
      error: () => { this.isLoadingHistorique = false; }
    });
  }

  onFilterHistorique(statut: string): void {
    this.statutHistorique = this.statutHistorique === statut ? '' : statut;
    this.pageHistorique = 1;
    this.loadHistorique();
  }

  // ─── Pagination générique ────────────────────────────────────

  get totalPages(): number {
    return this.pagination.total_pages || Math.ceil(this.pagination.total / this.pagination.limit);
  }

  nextPage(): void {
    if (this.pagination.page < this.totalPages) {
      this.pagination.page++;
      this.loadMarchands();
    }
  }

  previousPage(): void {
    if (this.pagination.page > 1) {
      this.pagination.page--;
      this.loadMarchands();
    }
  }

  goToPage(page: number): void {
    this.pagination.page = page;
    this.loadMarchands();
  }

  get pages(): number[] {
    const total = this.totalPages;
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    const current = this.pagination.page;
    const start = Math.max(1, current - 2);
    const end = Math.min(total, start + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  get totalPagesHistorique(): number {
    return this.paginationHistorique.total_pages || 1;
  }

  prevPageHistorique(): void {
    if (this.pageHistorique > 1) { this.pageHistorique--; this.loadHistorique(); }
  }

  nextPageHistorique(): void {
    if (this.pageHistorique < this.totalPagesHistorique) { this.pageHistorique++; this.loadHistorique(); }
  }

  prevPageCampagne(): void {
    if (this.pageCampagne > 1) { this.pageCampagne--; this.loadCampagnes(); }
  }

  nextPageCampagne(): void {
    const total = this.campagnes?.pagination?.total_pages || 1;
    if (this.pageCampagne < total) { this.pageCampagne++; this.loadCampagnes(); }
  }

  // ─── Export ──────────────────────────────────────────────────

  onExport(): void {
    this.paymentService.exportPayments().subscribe({
      error: (err) => console.error('Erreur export CSV', err)
    });
  }

  // ─── Logos marchands ─────────────────────────────────────────

  getMarchandLogoUrl(logo: string | null): string | null {
    return ProfileService.getPhotoUrl(logo);
  }

  // ─── Modal versement enrichi ─────────────────────────────────

  openVersementModal(v: Versement): void {
    this.selectedMerchantId = v.marchand_id;
    this.selectedMerchant = v.marchand.nom;
    this.montantMaxVersement = v.montant_a_reverser;
    this.versementMontant = v.montant_a_reverser;
    this.versementEstTotal = true;
    this.versementReference = '';
    this.versementNotes = '';
    this.versementFichier = null;
    this.versementFichierPreview = null;
    this.versementFichierNom = '';
    this.validationError = null;
    this.showVersementModal = true;
  }

  closeVersementModal(): void {
    this.showVersementModal = false;
  }

  onTogglePaiementTotal(isTotal: boolean): void {
    this.versementEstTotal = isTotal;
    if (isTotal) this.versementMontant = this.montantMaxVersement;
    else this.versementMontant = null;
  }

  onFichierChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.versementFichier = file;
      this.versementFichierNom = file.name;
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          this.versementFichierPreview = e.target?.result as string;
        };
        reader.readAsDataURL(file);
      } else {
        this.versementFichierPreview = null;
      }
    }
  }

  removeFichier(): void {
    this.versementFichier = null;
    this.versementFichierPreview = null;
    this.versementFichierNom = '';
  }

  confirmVersement(): void {
    if (!this.selectedMerchantId) return;
    if (!this.versementReference.trim()) {
      this.validationError = 'La référence InTouch est obligatoire.';
      return;
    }
    if (!this.versementMontant || this.versementMontant <= 0) {
      this.validationError = 'Le montant est invalide.';
      return;
    }
    if (this.versementMontant > this.montantMaxVersement) {
      this.validationError = `Le montant ne peut pas dépasser ${this.montantMaxVersement.toLocaleString('fr-FR')} FCFA.`;
      return;
    }

    this.isValidating = true;
    this.validationError = null;

    this.financeService.creerReversementInTouch({
      marchand_id: this.selectedMerchantId,
      montant: this.versementMontant,
      reference_intouch: this.versementReference,
      notes: this.versementNotes || undefined,
      preuve: this.versementFichier ?? undefined,
    }).subscribe({
      next: () => {
        this.isValidating = false;
        this.showVersementModal = false;
        this.showSuccessPopup = true;
        this.loadMarchands();
        this.loadStats();
        // Rafraîchir historique si déjà chargé
        if (this.historique.length) this.loadHistorique();
        setTimeout(() => { this.showSuccessPopup = false; }, 2500);
      },
      error: (err) => {
        this.isValidating = false;
        this.validationError = err.message || 'Erreur lors du versement.';
      }
    });
  }

  dismissError(): void {
    this.validationError = null;
  }

  // ─── Télécharger le reçu ────────────────────────────────────

  downloadRecu(v: Versement): void {
    const date = v.date_versement
      ? new Date(v.date_versement).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
      : new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
    const ref = v.reversement_id || 'N/A';
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Reçu - ${ref}</title>
    <style>body{font-family:Arial,sans-serif;padding:40px;max-width:600px;margin:auto;color:#111}h1{color:#008D36;text-align:center}.badge{display:inline-block;background:#e8f5e9;color:#008D36;padding:4px 14px;border-radius:20px;font-size:12px}.row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee}.total{font-weight:700;color:#008D36}</style>
    </head><body><h1>Club Promo</h1><p style="text-align:center"><span class="badge">Versement effectué</span></p><hr>
    <div class="row"><span>Référence</span><span>${ref}</span></div>
    <div class="row"><span>Date</span><span>${date}</span></div>
    <div class="row"><span>Marchand</span><span>${v.marchand.nom}</span></div>
    <div class="row"><span>Revenus générés</span><span>${v.revenus.toLocaleString('fr-FR')} FCFA</span></div>
    <div class="row"><span>Commission Club Promo</span><span>${v.commission.toLocaleString('fr-FR', {minimumFractionDigits:2})} FCFA</span></div>
    <div class="row total"><span>Montant versé</span><span>${v.montant_a_reverser.toLocaleString('fr-FR', {minimumFractionDigits:2})} FCFA</span></div>
    <p style="text-align:center;margin-top:30px;font-size:11px;color:#999">Généré automatiquement par Club Promo</p>
    <script>window.onload=function(){window.print()}<\/script></body></html>`;
    const win = window.open('', '_blank', 'width=640,height=800');
    if (win) { win.document.write(html); win.document.close(); }
  }

  // ─── Helpers affichage ───────────────────────────────────────

  statutLabel(statut: string): string {
    const map: Record<string, string> = {
      complete: 'Versé', en_attente: 'En attente', en_cours: 'En cours', echoue: 'Échoué'
    };
    return map[statut] || statut;
  }

  statutClass(statut: string): string {
    const map: Record<string, string> = {
      complete: 'bg-green-50 text-green-700',
      en_cours: 'bg-blue-50 text-blue-700',
      en_attente: 'bg-gray-100 text-gray-600',
      echoue: 'bg-red-50 text-red-600',
    };
    return map[statut] || 'bg-gray-100 text-gray-600';
  }

  dotClass(statut: string): string {
    const map: Record<string, string> = {
      complete: 'bg-green-500', en_cours: 'bg-blue-500', en_attente: 'bg-gray-400', echoue: 'bg-red-500'
    };
    return map[statut] || 'bg-gray-400';
  }

  // ─── Charts ──────────────────────────────────────────────────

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
