import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FinanceService } from '../../../core/services/finance.service';
import { CommissionService } from '../../../core/services/commission.service';
import { CommissionStatsResponse } from '../../../core/models/api.models';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-journal-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './journal-component.component.html',
  styleUrl: './journal-component.component.css',
})
export class JournalComponentComponent implements OnInit {
  private readonly financeService = inject(FinanceService);
  private readonly commissionService = inject(CommissionService);

  // ─── Données ────────────────────────────────────────────────
  items: any[] = [];
  isLoading = false;
  stats: CommissionStatsResponse | null = null;
  isLoadingStats = true;

  // ─── Filtres ─────────────────────────────────────────────────
  filterType: 'all' | 'versement' | 'paiement' | 'adhesion' = 'all';
  searchTerm = '';
  dateDebut = '';
  dateFin = '';

  // ─── Pagination ──────────────────────────────────────────────
  pagination = { page: 1, limit: 20, total: 0, total_pages: 0 };

  readonly apiUrl = environment.apiUrl;

  ngOnInit(): void {
    this.load();
    this.loadStats();
  }

  loadStats(): void {
    this.isLoadingStats = true;
    this.stats = null;
    this.commissionService.getStats(
      this.dateDebut || undefined,
      this.dateFin || undefined,
      this.filterType !== 'all' ? this.filterType : undefined,
    ).subscribe({
      next: (s) => { this.stats = s; this.isLoadingStats = false; },
      error: ()  => { this.isLoadingStats = false; },
    });
  }

  load(): void {
    this.isLoading = true;
    this.financeService.getJournal(
      this.pagination.page,
      this.pagination.limit,
      this.filterType,
      this.searchTerm || undefined,
      this.dateDebut || undefined,
      this.dateFin || undefined,
    ).subscribe({
      next: (res) => {
        this.items = res.items ?? [];
        this.pagination = { ...this.pagination, ...res.pagination };
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; },
    });
  }

  onFilterChange(): void {
    this.pagination.page = 1;
    this.load();
    this.loadStats();
  }

  onSearch(): void {
    this.pagination.page = 1;
    this.load();
    this.loadStats();
  }

  resetFilters(): void {
    this.filterType = 'all';
    this.searchTerm = '';
    this.dateDebut = '';
    this.dateFin = '';
    this.pagination.page = 1;
    this.load();
    this.loadStats();
  }

  previousPage(): void {
    if (this.pagination.page > 1) {
      this.pagination.page--;
      this.load();
    }
  }

  nextPage(): void {
    if (this.pagination.page < this.pagination.total_pages) {
      this.pagination.page++;
      this.load();
    }
  }

  goToPage(p: number): void {
    this.pagination.page = p;
    this.load();
  }

  get pages(): number[] {
    return Array.from({ length: this.pagination.total_pages }, (_, i) => i + 1);
  }

  typeBadge(type: string): string {
    if (type === 'versement') return 'bg-purple-50 text-purple-700';
    if (type === 'adhesion')  return 'bg-orange-50 text-orange-700';
    return 'bg-blue-50 text-blue-700';
  }

  typeLabel(type: string): string {
    if (type === 'versement') return '\u2191 Versement';
    if (type === 'adhesion')  return '\u2605 Adh\u00e9sion';
    return '\u2193 Paiement';
  }

  typeFraisLabel(typeFrais: string): string {
    if (typeFrais === 'client_adhesion')      return 'Frais d\'adh\u00e9sion — Particulier';
    if (typeFrais === 'merchant_registration') return 'Frais d\'inscription — Marchand';
    return typeFrais ?? '\u2014';
  }

  statutBadge(statut: string): string {
    if (statut === 'complete') return 'bg-green-50 text-green-700';
    if (statut === 'echoue') return 'bg-red-50 text-red-700';
    return 'bg-yellow-50 text-yellow-700';
  }

  statutLabel(statut: string): string {
    if (statut === 'complete') return 'Complété';
    if (statut === 'echoue') return 'Échoué';
    return 'En attente';
  }

  openPreuve(url: string): void {
    window.open(url, '_blank');
  }
}
