import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { NotificationListResponse, ApiError } from '../models/api.models';

@Injectable({
    providedIn: 'root',
})
export class NotificationService {
    private readonly http = inject(HttpClient);

    getNotifications(params?: {
        page?: number;
        limit?: number;
        type?: string;
        lu?: boolean | null;
        canal?: string;
        search?: string;
        utilisateur_id?: string;
        date_debut?: string;
        date_fin?: string;
    }): Observable<NotificationListResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.admin.notifications}`;
        let httpParams = new HttpParams();

        if (params?.page) httpParams = httpParams.set('page', params.page.toString());
        if (params?.limit) httpParams = httpParams.set('limit', params.limit.toString());
        if (params?.type) httpParams = httpParams.set('type', params.type);
        if (params?.lu !== null && params?.lu !== undefined) httpParams = httpParams.set('lu', params.lu.toString());
        if (params?.canal) httpParams = httpParams.set('canal', params.canal);
        if (params?.search) httpParams = httpParams.set('search', params.search);
        if (params?.utilisateur_id) httpParams = httpParams.set('utilisateur_id', params.utilisateur_id);
        if (params?.date_debut) httpParams = httpParams.set('date_debut', params.date_debut);
        if (params?.date_fin) httpParams = httpParams.set('date_fin', params.date_fin);

        return this.http.get<NotificationListResponse>(url, { params: httpParams }).pipe(
            catchError(this.handleError)
        );
    }

    markAsRead(notificationId: string): Observable<any> {
        const url = `${environment.apiUrl}${environment.endpoints.admin.notifications}/${notificationId}/read`;
        return this.http.patch(url, {}).pipe(
            catchError(this.handleError)
        );
    }

    private handleError(error: HttpErrorResponse): Observable<never> {
        let errorMessage = 'Une erreur est survenue';
        if (error.error instanceof ErrorEvent) {
            errorMessage = `Erreur: ${error.error.message}`;
        } else {
            if (error.error?.message) {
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
