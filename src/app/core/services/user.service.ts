import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { UtilisateurListResponse, UtilisateurDetail, ToggleStatusResponse, ApiError } from '../models/api.models';

@Injectable({
    providedIn: 'root',
})
export class UserService {
    private readonly http = inject(HttpClient);

    /**
     * Get all users with pagination, search and filters
     */
    getUsers(params?: {
        page?: number;
        limit?: number;
        search?: string;
        type?: string;
        statut?: string;
    }): Observable<UtilisateurListResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.admin.users}`;
        let httpParams = new HttpParams();

        if (params?.page) httpParams = httpParams.set('page', params.page.toString());
        if (params?.limit) httpParams = httpParams.set('limit', params.limit.toString());
        if (params?.search) httpParams = httpParams.set('search', params.search);
        if (params?.type) httpParams = httpParams.set('type', params.type);
        if (params?.statut) httpParams = httpParams.set('statut', params.statut);

        return this.http.get<UtilisateurListResponse>(url, { params: httpParams }).pipe(
            catchError(this.handleError)
        );
    }

    getUserById(id: string): Observable<UtilisateurDetail> {
        const url = `${environment.apiUrl}${environment.endpoints.admin.users}/${id}`;
        return this.http.get<UtilisateurDetail>(url).pipe(
            catchError(this.handleError)
        );
    }

    toggleStatus(id: string): Observable<ToggleStatusResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.admin.users}/${id}/toggle-status`;
        return this.http.post<ToggleStatusResponse>(url, {}).pipe(
            catchError(this.handleError)
        );
    }

    createCommercial(data: { nom_complet: string; email: string; telephone: string; taux_commission: number }): Observable<any> {
        const url = `${environment.apiUrl}${(environment.endpoints as any).commerciaux.create}`;
        return this.http.post<any>(url, data).pipe(
            catchError(this.handleError)
        );
    }

    private handleError(error: HttpErrorResponse): Observable<never> {
        let errorMessage = 'Une erreur est survenue';

        if (error.error instanceof ErrorEvent) {
            errorMessage = `Erreur: ${error.error.message}`;
        } else {
            if (error.error && error.error.message) {
                errorMessage = error.error.message;
            } else if (error.status === 0) {
                errorMessage = 'Impossible de contacter le serveur';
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
