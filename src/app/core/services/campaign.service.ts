import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
    Campaign,
    CampaignStats,
    CampaignPreview,
    CampaignDetail,
    CampaignDetailResponse,
    CampaignValidationResponse,
    CampaignFilters,
    ApiResponse,
    ApiError,
    PendingCampaignResponse,
    CampagneListResponse
} from '../models/api.models';

@Injectable({
    providedIn: 'root',
})
export class CampaignService {
    private readonly http = inject(HttpClient);

    /**
     * Get all campaigns with pagination and filters
     */
    getAllCampaigns(params?: {
        page?: number;
        limit?: number;
        statut?: string;
        search?: string;
    }): Observable<CampagneListResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.campaigns.list}`;
        let httpParams = new HttpParams();

        if (params?.page) httpParams = httpParams.set('page', params.page.toString());
        if (params?.limit) httpParams = httpParams.set('limit', params.limit.toString());
        if (params?.statut) httpParams = httpParams.set('statut', params.statut);
        if (params?.search) httpParams = httpParams.set('search', params.search);

        return this.http.get<CampagneListResponse>(url, { params: httpParams }).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Get pending campaigns
     */
    getPendingCampaigns(page: number = 1, limit: number = 10): Observable<PendingCampaignResponse> {
        const url = `${environment.apiUrl}/admin/campaigns/pending`;
        let params = new HttpParams()
            .set('page', page.toString())
            .set('limit', limit.toString());

        return this.http.get<PendingCampaignResponse>(url, { params }).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Get campaign by ID
     */
    getCampaignById(id: string): Observable<ApiResponse<Campaign>> {
        const url = `${environment.apiUrl}${environment.endpoints.campaigns.detail}/${id}`;

        return this.http.get<ApiResponse<Campaign>>(url).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Block a campaign
     */
    blockCampaign(id: string, raison: string): Observable<ApiResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.campaigns.block}/${id}/block`;

        return this.http.post<ApiResponse>(url, { raison }).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Validate a campaign and generate coupons
     */
    validateCampaign(id: string): Observable<ApiResponse<CampaignValidationResponse>> {
        const url = `${environment.apiUrl}${environment.endpoints.campaigns.validate}/${id}/validate`;

        return this.http.post<ApiResponse<CampaignValidationResponse>>(url, {}).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Get campaign statistics
     */
    getCampaignStats(): Observable<ApiResponse<CampaignStats>> {
        const url = `${environment.apiUrl}${environment.endpoints.campaigns.stats}`;

        return this.http.get<ApiResponse<CampaignStats>>(url).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Get campaign detail (campagne + coupons)
     * GET /api/admin/campaigns/{id}
     */
    getCampaignDetail(id: string): Observable<CampaignDetailResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.campaigns.detail}/${id}`;

        return this.http.get<CampaignDetailResponse>(url).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Get campaign preview
     */
    getCampaignPreview(id: string): Observable<ApiResponse<CampaignPreview>> {
        const url = `${environment.apiUrl}${environment.endpoints.campaigns.preview}/${id}/preview`;

        return this.http.get<ApiResponse<CampaignPreview>>(url).pipe(
            catchError(this.handleError)
        );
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
                errorMessage = 'Campagne non trouvée';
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
