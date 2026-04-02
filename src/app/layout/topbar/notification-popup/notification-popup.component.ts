import { Component, inject, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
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
    private readonly sanitizer = inject(DomSanitizer);
    private readonly _iconCache = new Map<string, SafeHtml>();

    private safe(html: string): SafeHtml {
        if (!this._iconCache.has(html)) {
            this._iconCache.set(html, this.sanitizer.bypassSecurityTrustHtml(html));
        }
        return this._iconCache.get(html)!;
    }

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

    getTypeIcon(type: string): SafeHtml {
        const icons: Record<string, string> = {
            compte_desactive: `<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>`,
            compte_active: `<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>`,
            coupon_transfere: `<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>`,
            coupon_utilise: `<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`,
            campagne_validee: `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 01-5.714 0M18 8a6 6 0 10-12 0c0 7-3 7-3 7h18s-3 0-3-7M13.73 21a2 2 0 01-3.46 0" /></svg>`,
            campagne_bloquee: `<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>`,
            campagne_expiree: `<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`,
            expiration_7j: `<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>`,
            expiration_24h: `<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 01-5.714 0M18 8a6 6 0 10-12 0c0 7-3 7-3 7h18s-3 0-3-7M13.73 21a2 2 0 01-3.46 0" /></svg>`,
            confirmation_paiement: `<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" /></svg>`,
        };
        const raw = icons[type] || `<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 01-5.714 0M18 8a6 6 0 10-12 0c0 7-3 7-3 7h18s-3 0-3-7M13.73 21a2 2 0 01-3.46 0" /></svg>`;
        return this.safe(raw);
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

    getCanalIcon(canal: string): SafeHtml {
        if (canal === 'email') return this.safe(`<svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M21.75 7.5v9a2.25 2.25 0 01-2.25 2.25h-15A2.25 2.25 0 012.25 16.5v-9m19.5 0A2.25 2.25 0 0019.5 5.25h-15A2.25 2.25 0 002.25 7.5m19.5 0l-9.75 6.5-9.75-6.5" /></svg>`);
        if (canal === 'sms') return this.safe(`<svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>`);
        return this.safe(`<svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 01-5.714 0M18 8a6 6 0 10-12 0c0 7-3 7-3 7h18s-3 0-3-7M13.73 21a2 2 0 01-3.46 0" /></svg>`);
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
