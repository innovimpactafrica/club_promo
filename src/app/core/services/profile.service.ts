import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
    AdminProfile,
    UpdateProfileRequest,
    ApiError,
} from '../models/api.models';

@Injectable({
    providedIn: 'root',
})
export class ProfileService {
    private readonly http = inject(HttpClient);

    // Observable partagé pour la photo de profil (topbar + mon-compte)
    private profileSubject = new BehaviorSubject<AdminProfile | null>(null);
    public profile$ = this.profileSubject.asObservable();

    /**
     * Build full photo URL from a relative or absolute path
     */
    static getPhotoUrl(photo: string | null | undefined): string | null {
        if (!photo) return null;
        // Already a full URL
        if (photo.startsWith('http://') || photo.startsWith('https://')) {
            return photo;
        }
        // Relative path: prepend server URL
        const base = environment.serverUrl;
        return photo.startsWith('/') ? `${base}${photo}` : `${base}/${photo}`;
    }

    /**
     * Get admin profile
     */
    getProfile(): Observable<AdminProfile> {
        const url = `${environment.apiUrl}${environment.endpoints.admin.profile}`;

        return this.http.get<AdminProfile>(url).pipe(
            tap((profile) => this.profileSubject.next(profile)),
            catchError(this.handleError)
        );
    }

    /**
     * Update admin profile
     */
    updateProfile(data: UpdateProfileRequest): Observable<AdminProfile> {
        const url = `${environment.apiUrl}${environment.endpoints.admin.profile}`;

        return this.http.put<AdminProfile>(url, data).pipe(
            tap((profile) => this.profileSubject.next(profile)),
            catchError(this.handleError)
        );
    }

    /**
     * Update profile photo
     * Uploads as FormData (multipart), field name: photo
     */
    updatePhoto(file: File): Observable<any> {
        const url = `${environment.apiUrl}${environment.endpoints.admin.profilePhoto}`;

        const formData = new FormData();
        formData.append('photo', file);

        return this.http.put<any>(url, formData).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Get platform parameters
     */
    getParametres(): Observable<any> {
        const url = `${environment.apiUrl}${environment.endpoints.parametres.get}`;
        return this.http.get<any>(url).pipe(catchError(this.handleError));
    }

    /**
     * Update platform parameters
     */
    updateParametres(data: Record<string, number>): Observable<any> {
        const url = `${environment.apiUrl}${environment.endpoints.parametres.update}`;
        return this.http.patch<any>(url, data).pipe(catchError(this.handleError));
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
            } else if (error.status === 413) {
                errorMessage = 'Fichier trop volumineux';
            } else if (error.status === 415) {
                errorMessage = 'Format de fichier non supporté';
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
