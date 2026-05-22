import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FinanceService } from '../../core/services/finance.service';
import {
  FinanceVueGlobale,
  FinanceParCampagneResponse,
  FinanceTresorerie,
  FinanceReversementsResponse,
  FinanceAlertes,
} from '../../core/models/api.models';

@Component({
  selector: 'app-finance',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  templateUrl: './finance.component.html',
  styleUrl: './finance.component.css',
})
export class FinanceComponent implements OnInit {
  private readonly financeService = inject(FinanceService);

  // ─── Onglet actif ───────────────────────────────────────────
  activeTab: 'globale' | 'marchand' | 'campagne' | 'reversements' | 'tresorerie' | 'alertes' = 'globale';

  // ─── Vue globale ────────────────────────────────────────────
  vueGlobale: FinanceVueGlobale | null = null;
  isLoadingGlobale = false;

  // ─── Vue par campagne ────────────────────────────────────────
  campagnes: FinanceParCampagneResponse | null = null;
  isLoadingCampagnes = false;
  searchCampagne = '';
  pageCampagne = 1;

  // ─── Trésorerie ──────────────────────────────────────────────
  tresorerie: FinanceTresorerie | null = null;
  isLoadingTresorerie = false;
  dateDebutTresorerie = '';
  dateFinTresorerie = '';

  // ─── Reversements ────────────────────────────────────────────
  reversements: FinanceReversementsResponse | null = null;
  isLoadingReversements = false;
  searchReversement = '';
  statutFilterReversement = '';
  pageReversement = 1;

  // ─── Popup nouveau reversement InTouch ───────────────────────
  showPopupInTouch = false;
  popupMarchandId  = '';
  popupMontant     = 0;
  popupReference   = '';
  popupNotes       = '';
  isSubmittingInTouch = false;
  popupError: string | null = null;
  popupSuccess = false;

  // ─── Alertes ─────────────────────────────────────────────────
  alertes: FinanceAlertes | null = null;
  isLoadingAlertes = false;

  ngOnInit(): void {
    this.loadVueGlobale();
  }

  // ─── Navigation ──────────────────────────────────────────────
  setTab(tab: typeof this.activeTab): void {
    this.activeTab = tab;
    switch (tab) {
      case 'globale':      if (!this.vueGlobale)   this.loadVueGlobale();      break;
      case 'campagne':     if (!this.campagnes)     this.loadCampagnes();       break;
      case 'reversements': if (!this.reversements)  this.loadReversements();    break;
      case 'tresorerie':   if (!this.tresorerie)    this.loadTresorerie();      break;
      case 'alertes':      if (!this.alertes)       this.loadAlertes();         break;
    }
  }

  // ─── Loaders ─────────────────────────────────────────────────
  loadVueGlobale(): void {
    this.isLoadingGlobale = true;
    this.financeService.getVueGlobale().subscribe({
      next: (d: FinanceVueGlobale) => { this.vueGlobale = d; this.isLoadingGlobale = false; },
      error: ()  => { this.isLoadingGlobale = false; },
    });
  }

  loadCampagnes(): void {
    this.isLoadingCampagnes = true;
    this.financeService.getParCampagne(this.pageCampagne, 20, this.searchCampagne || undefined).subscribe({
      next: (d: FinanceParCampagneResponse) => { this.campagnes = d; this.isLoadingCampagnes = false; },
      error: ()  => { this.isLoadingCampagnes = false; },
    });
  }

  loadTresorerie(): void {
    this.isLoadingTresorerie = true;
    this.financeService.getTresorerie(this.dateDebutTresorerie || undefined, this.dateFinTresorerie || undefined).subscribe({
      next: (d: FinanceTresorerie) => { this.tresorerie = d; this.isLoadingTresorerie = false; },
      error: ()  => { this.isLoadingTresorerie = false; },
    });
  }

  loadReversements(): void {
    this.isLoadingReversements = true;
    this.financeService.getReversements(
      this.pageReversement, 20,
      this.searchReversement || undefined,
      this.statutFilterReversement || undefined,
    ).subscribe({
      next: (d: FinanceReversementsResponse) => { this.reversements = d; this.isLoadingReversements = false; },
      error: ()  => { this.isLoadingReversements = false; },
    });
  }

  loadAlertes(): void {
    this.isLoadingAlertes = true;
    this.financeService.getAlertes().subscribe({
      next: (d: FinanceAlertes) => { this.alertes = d; this.isLoadingAlertes = false; },
      error: ()  => { this.isLoadingAlertes = false; },
    });
  }

  // ─── Actions campagne ─────────────────────────────────────────
  onSearchCampagne(): void {
    this.pageCampagne = 1;
    this.loadCampagnes();
  }

  prevPageCampagne(): void {
    if (this.pageCampagne > 1) { this.pageCampagne--; this.loadCampagnes(); }
  }

  nextPageCampagne(): void {
    const total = this.campagnes?.pagination.total_pages ?? 1;
    if (this.pageCampagne < total) { this.pageCampagne++; this.loadCampagnes(); }
  }

  // ─── Actions trésorerie ───────────────────────────────────────
  onFilterTresorerie(): void {
    this.tresorerie = null;
    this.loadTresorerie();
  }

  // ─── Actions reversements ─────────────────────────────────────
  onSearchReversement(): void {
    this.pageReversement = 1;
    this.loadReversements();
  }

  prevPageReversement(): void {
    if (this.pageReversement > 1) { this.pageReversement--; this.loadReversements(); }
  }

  nextPageReversement(): void {
    const total = this.reversements?.pagination.total_pages ?? 1;
    if (this.pageReversement < total) { this.pageReversement++; this.loadReversements(); }
  }

  // ─── Popup InTouch ──────────────────────────────────────────
  openPopupInTouch(marchandId = ''): void {
    this.popupMarchandId  = marchandId;
    this.popupMontant     = 0;
    this.popupReference   = '';
    this.popupNotes       = '';
    this.popupError       = null;
    this.popupSuccess     = false;
    this.showPopupInTouch = true;
  }

  closePopupInTouch(): void {
    this.showPopupInTouch = false;
  }

  submitInTouch(): void {
    if (!this.popupMarchandId || !this.popupMontant || !this.popupReference) {
      this.popupError = 'Marchand, montant et référence InTouch sont obligatoires.';
      return;
    }
    this.popupError = null;
    this.isSubmittingInTouch = true;
    this.financeService.creerReversementInTouch({
      marchand_id:       this.popupMarchandId,
      montant:           this.popupMontant,
      reference_intouch: this.popupReference,
      notes:             this.popupNotes || undefined,
    }).subscribe({
      next: () => {
        this.isSubmittingInTouch = false;
        this.popupSuccess = true;
        setTimeout(() => {
          this.closePopupInTouch();
          this.reversements = null;
          this.loadReversements();
        }, 1500);
      },
      error: (err: any) => {
        this.isSubmittingInTouch = false;
        this.popupError = err?.error?.message ?? 'Une erreur est survenue.';
      },
    });
  }

  confirmerReversement(id: string): void {
    this.financeService.updateStatutReversement(id, 'complete').subscribe({
      next: () => { this.reversements = null; this.loadReversements(); },
    });
  }

  echouerReversement(id: string): void {
    this.financeService.updateStatutReversement(id, 'echoue').subscribe({
      next: () => { this.reversements = null; this.loadReversements(); },
    });
  }

  // ─── Alertes: total ──────────────────────────────────────────
  get totalAlertes(): number {
    if (!this.alertes) return 0;
    return (
      this.alertes.marchands_en_retard.length +
      this.alertes.reversements_en_echec.length +
      this.alertes.anomalies_campagnes.length +
      this.alertes.pics_transactions.length
    );
  }

  // ─── Utilitaires ─────────────────────────────────────────────
  formatMontant(v: number): string {
    return new Intl.NumberFormat('fr-FR').format(Math.round(v)) + ' FCFA';
  }

  statutLabel(s: string): string {
    const map: Record<string, string> = {
      en_attente: 'En attente',
      en_cours:   'En cours',
      complete:   'Confirmé',
      echoue:     'Échoué',
    };
    return map[s] ?? s;
  }

  statutClass(s: string): string {
    const map: Record<string, string> = {
      en_attente: 'badge-warning',
      en_cours:   'badge-info',
      complete:   'badge-success',
      echoue:     'badge-danger',
    };
    return map[s] ?? 'badge-secondary';
  }

  campagneStatutClass(s: string): string {
    const map: Record<string, string> = {
      active:   'badge-success',
      en_attente: 'badge-warning',
      bloquee:  'badge-danger',
      expiree:  'badge-secondary',
      terminee: 'badge-secondary',
    };
    return map[s] ?? 'badge-secondary';
  }
}
