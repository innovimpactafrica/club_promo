import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { CommissionStatsResponse, ApiError } from '../models/api.models';

@Injectable({
    providedIn: 'root',
})
export class CommissionService {
    private readonly http = inject(HttpClient);

    /**
     * Get commission statistics
     */
    getStats(): Observable<CommissionStatsResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.commissions.stats}`;

        return this.http.get<CommissionStatsResponse>(url).pipe(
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
