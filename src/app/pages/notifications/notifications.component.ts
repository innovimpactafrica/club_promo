import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';
import { Notification, NotificationListResponse, NotificationStats } from '../../core/models/api.models';

@Component({
    selector: 'app-notifications',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule],
    templateUrl: './notifications.component.html',
    styleUrl: './notifications.component.css'
})
export class NotificationsComponent implements OnInit {
    private readonly notificationService = inject(NotificationService);

    // Data
    notifications: Notification[] = [];
    notificationsParDate: Record<string, Notification[]> = {};
    dateGroups: string[] = [];
    stats: NotificationStats = {
        total: 0,
        lues: 0,
        non_lues: 0,
        par_canal: { email: 0, sms: 0, autre: 0 },
        par_type: {},
        total_utilisateurs_concernes: 0
    };
    pagination = { page: 1, limit: 20, total: 0, total_pages: 0 };
    isLoading = false;
    errorMessage = '';

    // Filters
    filterType = '';
    filterLu: string = '';   // '', 'true', 'false'
    filterCanal = '';
    searchTerm = '';

    // Notification type labels map
    typeLabels: Record<string, string> = {
        compte_desactive: 'Compte désactivé',
        compte_active: 'Compte activé',
        coupon_transfere: 'Coupon transféré',
        coupon_utilise: 'Coupon utilisé',
        campagne_validee: 'Campagne validée',
        campagne_bloquee: 'Campagne bloquée',
        campagne_expiree: 'Campagne expirée',
        expiration_7j: 'Expiration 7 jours',
        expiration_24h: 'Expiration 24h',
        confirmation_paiement: 'Confirmation de paiement',
    };

    availableTypes = Object.keys(this.typeLabels);

    ngOnInit(): void {
        this.loadNotifications();
    }

    loadNotifications(): void {
        this.isLoading = true;
        this.errorMessage = '';

        const params: {
            page: number;
            limit: number;
            type?: string;
            lu?: boolean;
            canal?: string;
            search?: string;
        } = {
            page: this.pagination.page,
            limit: this.pagination.limit,
        };

        if (this.filterType) params['type'] = this.filterType;
        if (this.filterLu !== '') params['lu'] = this.filterLu === 'true';
        if (this.filterCanal) params['canal'] = this.filterCanal;
        if (this.searchTerm) params['search'] = this.searchTerm;

        this.notificationService.getNotifications(params).subscribe({
            next: (res: NotificationListResponse) => {
                this.notifications = res.notifications;
                this.notificationsParDate = res.notifications_par_date;
                this.dateGroups = Object.keys(res.notifications_par_date);
                this.pagination = { ...res.pagination };
                this.stats = res.stats;
                this.isLoading = false;
            },
            error: (err: { message?: string }) => {
                console.error('Erreur chargement notifications', err);
                this.errorMessage = err.message || 'Erreur lors du chargement des notifications';
                this.isLoading = false;
            }
        });
    }

    onFilter(): void {
        this.pagination.page = 1;
        this.loadNotifications();
    }

    onSearch(): void {
        this.pagination.page = 1;
        this.loadNotifications();
    }

    onPageChange(page: number): void {
        this.pagination.page = page;
        this.loadNotifications();
    }

    get totalPages(): number {
        return this.pagination.total_pages;
    }

    resetFilters(): void {
        this.filterType = '';
        this.filterLu = '';
        this.filterCanal = '';
        this.searchTerm = '';
        this.pagination.page = 1;
        this.loadNotifications();
    }

    getTypeLabel(type: string): string {
        return this.typeLabels[type] || type;
    }

    getTypeBadgeClass(type: string): string {
        const map: Record<string, string> = {
            compte_desactive: 'badge-red',
            compte_active: 'badge-green',
            coupon_transfere: 'badge-blue',
            coupon_utilise: 'badge-purple',
            campagne_validee: 'badge-green',
            campagne_bloquee: 'badge-red',
            campagne_expiree: 'badge-gray',
            expiration_7j: 'badge-orange',
            expiration_24h: 'badge-orange',
            confirmation_paiement: 'badge-blue',
        };
        return map[type] || 'badge-gray';
    }

    getTypeIcon(type: string): string {
        const map: Record<string, string> = {
            compte_desactive: '🔒',
            compte_active: '🔓',
            coupon_transfere: '🎟️',
            coupon_utilise: '✅',
            campagne_validee: '📣',
            campagne_bloquee: '🚫',
            campagne_expiree: '⏰',
            expiration_7j: '⚠️',
            expiration_24h: '🔔',
            confirmation_paiement: '💳',
        };
        return map[type] || '📨';
    }

    getCanalIcon(canal: string): string {
        if (canal === 'email') return '📧';
        if (canal === 'sms') return '📱';
        return '📨';
    }

    markAsRead(notif: Notification): void {
        if (notif.lu) return;
        this.notificationService.markAsRead(notif.id).subscribe({
            next: () => {
                notif.lu = true;
                this.stats.non_lues = Math.max(0, this.stats.non_lues - 1);
                this.stats.lues++;
            },
            error: (err: { message?: string }) => {
                console.error('Erreur marquage notification', err);
            }
        });
    }

    getPageNumbers(): number[] {
        const total = this.pagination.total_pages;
        if (total <= 7) {
            return Array.from({ length: total }, (_, i) => i + 1);
        }
        const current = this.pagination.page;
        const pages: number[] = [];
        if (current > 3) pages.push(1, -1);
        for (let i = Math.max(1, current - 2); i <= Math.min(total, current + 2); i++) {
            pages.push(i);
        }
        if (current < total - 2) pages.push(-1, total);
        return pages;
    }
}
