import { Component, inject, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationService } from '../../../core/services/notification.service';
import { Notification, NotificationListResponse } from '../../../core/models/api.models';

@Component({
    selector: 'app-notification-popup',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './notification-popup.component.html',
    styleUrls: ['./notification-popup.component.css']
})
export class NotificationPopupComponent implements OnInit {
    @Output() closePopup = new EventEmitter<void>();

    private readonly notificationService = inject(NotificationService);

    notifications: Notification[] = [];
    unreadCount = 0;
    isLoading = false;

    // ─── Type labels ───
    readonly typeLabels: Record<string, string> = {
        compte_desactive: 'Compte désactivé',
        compte_active: 'Compte activé',
        coupon_transfere: 'Coupon transféré',
        coupon_utilise: 'Coupon utilisé',
        campagne_validee: 'Campagne validée',
        campagne_bloquee: 'Campagne bloquée',
        campagne_expiree: 'Campagne expirée',
        expiration_7j: 'Expiration 7j',
        expiration_24h: 'Expiration 24h',
        confirmation_paiement: 'Paiement confirmé',
    };

    ngOnInit(): void {
        this.loadNotifications();
    }

    loadNotifications(): void {
        this.isLoading = true;
        this.notificationService.getNotifications({ page: 1, limit: 8 }).subscribe({
            next: (res: NotificationListResponse) => {
                this.notifications = res.notifications ?? [];
                this.unreadCount = res.stats?.non_lues ?? 0;
                this.isLoading = false;
            },
            error: () => {
                this.isLoading = false;
            }
        });
    }

    getTypeLabel(type: string): string {
        return this.typeLabels[type] || type;
    }

    getTypeIcon(type: string): string {
        const icons: Record<string, string> = {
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
        return icons[type] || '📨';
    }

    getIconBg(type: string): string {
        const map: Record<string, string> = {
            compte_desactive: 'icon-bg-red',
            compte_active: 'icon-bg-green',
            coupon_transfere: 'icon-bg-blue',
            coupon_utilise: 'icon-bg-purple',
            campagne_validee: 'icon-bg-green',
            campagne_bloquee: 'icon-bg-red',
            campagne_expiree: 'icon-bg-gray',
            expiration_7j: 'icon-bg-orange',
            expiration_24h: 'icon-bg-orange',
            confirmation_paiement: 'icon-bg-blue',
        };
        return map[type] || 'icon-bg-gray';
    }

    getCanalIcon(canal: string): string {
        return canal === 'email' ? '📧' : canal === 'sms' ? '📱' : '📨';
    }

    onClose(): void {
        this.closePopup.emit();
    }

    markAsRead(notif: Notification, event: MouseEvent): void {
        event.stopPropagation();
        if (notif.lu) return;
        this.notificationService.markAsRead(notif.id).subscribe({
            next: () => {
                notif.lu = true;
                this.unreadCount = Math.max(0, this.unreadCount - 1);
            }
        });
    }
}
