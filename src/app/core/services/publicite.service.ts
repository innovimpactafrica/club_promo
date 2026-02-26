import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Publicite, PubliciteListResponse, ApiError } from '../models/api.models';

@Injectable({
    providedIn: 'root',
})
export class PubliciteService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}${environment.endpoints.publicites.list}`;

    getAll(params?: { page?: number; limit?: number; search?: string }): Observable<PubliciteListResponse> {
        let httpParams = new HttpParams();
        if (params?.page) httpParams = httpParams.set('page', params.page.toString());
        if (params?.limit) httpParams = httpParams.set('limit', params.limit.toString());
        if (params?.search) httpParams = httpParams.set('search', params.search);
        return this.http.get<PubliciteListResponse>(this.baseUrl, { params: httpParams }).pipe(
            catchError(this.handleError)
        );
    }

    getById(id: string): Observable<Publicite> {
        return this.http.get<Publicite>(`${this.baseUrl}/${id}`).pipe(
            catchError(this.handleError)
        );
    }

    create(formData: FormData): Observable<any> {
        return this.http.post<any>(this.baseUrl, formData).pipe(
            catchError(this.handleError)
        );
    }

    update(id: string, formData: FormData): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/${id}`, formData).pipe(
            catchError(this.handleError)
        );
    }

    delete(id: string): Observable<any> {
        return this.http.delete<any>(`${this.baseUrl}/${id}`).pipe(
            catchError(this.handleError)
        );
    }

    renew(id: string, dateFin: string): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/${id}/renew`, { date_fin: dateFin }).pipe(
            catchError(this.handleError)
        );
    }

    private handleError(error: HttpErrorResponse): Observable<never> {
        let errorMessage = 'Une erreur est survenue';
        if (error.error?.message) {
            errorMessage = error.error.message;
        } else if (error.status === 0) {
            errorMessage = 'Impossible de contacter le serveur';
        } else if (error.status === 404) {
            errorMessage = 'Publicité non trouvée';
        } else if (error.status === 403) {
            errorMessage = 'Accès non autorisé';
        } else if (error.status === 500) {
            errorMessage = 'Erreur serveur, veuillez réessayer plus tard';
        }
        return throwError(() => ({
            success: false,
            message: errorMessage,
            statusCode: error.status,
        } as ApiError));
    }
}
