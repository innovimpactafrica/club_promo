import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
    Payment,
    PaymentFilters,
    ApiResponse,
    ApiError,
    VersementListResponse
} from '../models/api.models';


@Injectable({
    providedIn: 'root',
})
export class PaymentService {
    private readonly http = inject(HttpClient);

    /**
     * Get all payments with optional filters
     */
    getPayments(filters?: PaymentFilters): Observable<ApiResponse<Payment[]>> {
        const url = `${environment.apiUrl}${environment.endpoints.payments.list}`;
        let params = new HttpParams();

        if (filters) {
            if (filters.status) params = params.set('status', filters.status);
            if (filters.merchantId) params = params.set('merchantId', filters.merchantId);
            if (filters.startDate) params = params.set('startDate', filters.startDate);
            if (filters.endDate) params = params.set('endDate', filters.endDate);
            if (filters.minAmount) params = params.set('minAmount', filters.minAmount.toString());
            if (filters.maxAmount) params = params.set('maxAmount', filters.maxAmount.toString());
            if (filters.search) params = params.set('search', filters.search);
            if (filters.page) params = params.set('page', filters.page.toString());
            if (filters.limit) params = params.set('limit', filters.limit.toString());
        }

        return this.http.get<ApiResponse<Payment[]>>(url, { params }).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Get versement history (payment history to merchants)
     */
    getPaymentHistory(params?: { page?: number; limit?: number; search?: string; statut?: string }): Observable<VersementListResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.payments.list}`;
        let httpParams = new HttpParams();

        if (params?.page) httpParams = httpParams.set('page', params.page.toString());
        if (params?.limit) httpParams = httpParams.set('limit', params.limit.toString());
        if (params?.search) httpParams = httpParams.set('search', params.search);
        if (params?.statut) httpParams = httpParams.set('statut', params.statut);

        return this.http.get<VersementListResponse>(url, { params: httpParams }).pipe(
            catchError(this.handleError)
        );
    }


    /**
     * Validate a payment
     */
    validatePayment(merchantId: string): Observable<ApiResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.payments.validate}/${merchantId}/validate`;

        return this.http.post<ApiResponse>(url, {}).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Export payments to CSV
     * Returns a Blob that can be downloaded
     */
    exportPayments(): Observable<Blob> {
        const url = `${environment.apiUrl}${environment.endpoints.payments.export}`;

        return this.http.get(url, { responseType: 'blob' }).pipe(
            tap((blob) => {
                // Trigger download
                this.downloadFile(blob, 'payments_export.csv');
            }),
            catchError(this.handleError)
        );
    }

    /**
     * Download file helper
     */
    private downloadFile(blob: Blob, filename: string): void {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        window.URL.revokeObjectURL(url);
    }

    /**
     * Handle HTTP errors
     */
    private handleError(error: HttpErrorResponse): Observable<never> {
        let errorMessage = 'Une erreur est survenue';

        if (error.error instanceof ErrorEvent) {
            errorMessage = `Erreur: ${error.error.message}`;
        } else {
            if (error.error && error.error.message) {
                errorMessage = error.error.message;
            } else if (error.status === 0) {
                errorMessage = 'Impossible de contacter le serveur';
            } else if (error.status === 403) {
                errorMessage = 'Accès non autorisé';
            } else if (error.status === 404) {
                errorMessage = 'Paiement non trouvé';
            } else if (error.status === 500) {
                errorMessage = 'Erreur serveur, veuillez réessayer plus tard';
            }
        }

        return throwError(() => ({
            success: false,
            message: errorMessage,
            statusCode: error.status,
        } as ApiError));
    }
}
