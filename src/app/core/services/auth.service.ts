import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
    LoginRequest,
    LoginResponse,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    ResendOtpRequest,
    ResendOtpResponse,
    VerifyOtpRequest,
    VerifyOtpResponse,
    ResetPasswordRequest,
    ApiResponse,
    ApiError,
    AdminUser,
} from '../models/api.models';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    private readonly http = inject(HttpClient);
    private readonly router = inject(Router);

    private readonly TOKEN_KEY = 'club_promo_admin_token';
    private readonly USER_KEY = 'club_promo_admin_user';

    private currentUserSubject = new BehaviorSubject<AdminUser | null>(
        this.getUserFromStorage()
    );
    public currentUser$ = this.currentUserSubject.asObservable();

    /**
     * Login admin user
     */
    login(email: string, password: string): Observable<LoginResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.auth.login}`;
        const body: LoginRequest = { email, password };

        return this.http.post<LoginResponse>(url, body).pipe(
            tap((response) => {
                if (response.token && response.utilisateur) {
                    this.setToken(response.token);
                    this.setUser(response.utilisateur);
                    this.currentUserSubject.next(response.utilisateur);
                }
            }),
            catchError(this.handleError)
        );
    }

    /**
     * Logout user - call backend API first, then clear local state
     */
    logout(): void {
        const url = `${environment.apiUrl}${environment.endpoints.auth.logout}`;

        // Call backend logout API with token (interceptor will add Authorization header)
        this.http.post(url, {}).subscribe({
            next: () => {
                this.clearSessionAndRedirect();
            },
            error: (err) => {
                console.error('Logout API failed', err);
                // Even if API fails, always clear local state and redirect
                this.clearSessionAndRedirect();
            }
        });
    }

    /**
     * Force logout without calling backend (used by interceptor on 401)
     */
    forceLogout(): void {
        this.clearSessionAndRedirect();
    }

    /**
     * Clear all auth data and redirect to login
     */
    private clearSessionAndRedirect(): void {
        // Clear localStorage
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);

        // Clear sessionStorage
        sessionStorage.clear();

        // Clear auth cookies if any
        this.clearAuthCookies();

        // Reset user state
        this.currentUserSubject.next(null);

        // Redirect to login
        this.router.navigate(['/auth/login']);
    }

    /**
     * Clear authentication-related cookies
     */
    private clearAuthCookies(): void {
        const cookies = document.cookie.split(';');
        for (const cookie of cookies) {
            const name = cookie.split('=')[0].trim();
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
        }
    }

    /**
     * Initialize authentication state on app load
     * Validates stored token and clears if invalid/expired
     * Does NOT redirect - let the router/guards handle navigation
     */
    initializeAuth(): void {
        const token = this.getToken();

        if (token) {
            // Check if token is expired
            if (this.isTokenExpired(token)) {
                console.warn('Token expired on app load, clearing session');
                this.clearSession(); // Clear but don't redirect
            } else if (!this.validateToken(token)) {
                console.warn('Invalid token format on app load, clearing session');
                this.clearSession(); // Clear but don't redirect
            }
            // Token is valid, user remains authenticated
        }
    }

    /**
     * Clear all auth data WITHOUT redirecting
     * Used during app initialization to avoid redirect loops
     */
    private clearSession(): void {
        // Clear localStorage
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);

        // Clear sessionStorage
        sessionStorage.clear();

        // Clear auth cookies if any
        this.clearAuthCookies();

        // Reset user state
        this.currentUserSubject.next(null);
    }

    /**
     * Check if user is authenticated with valid token
     */
    isAuthenticated(): boolean {
        const token = this.getToken();
        if (!token) {
            return false;
        }

        // Check if token is expired
        if (this.isTokenExpired(token)) {
            return false;
        }

        return true;
    }

    /**
     * Get stored JWT token
     */
    getToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    /**
     * Get current user
     */
    getCurrentUser(): AdminUser | null {
        return this.currentUserSubject.value;
    }

    /**
     * Validate JWT token format
     */
    private validateToken(token: string): boolean {
        if (!token) {
            return false;
        }

        // JWT should have 3 parts separated by dots
        const parts = token.split('.');
        if (parts.length !== 3) {
            return false;
        }

        try {
            // Try to decode the payload to ensure it's valid base64
            const payload = JSON.parse(atob(parts[1]));
            return !!payload;
        } catch (error) {
            console.error('Token validation failed:', error);
            return false;
        }
    }

    /**
     * Check if JWT token is expired
     */
    private isTokenExpired(token: string): boolean {
        if (!token) {
            return true;
        }

        try {
            const parts = token.split('.');
            if (parts.length !== 3) {
                return true;
            }

            const payload = JSON.parse(atob(parts[1]));

            // Check if exp claim exists
            if (!payload.exp) {
                // If no expiration, consider it valid (some tokens don't have exp)
                return false;
            }

            // exp is in seconds, Date.now() is in milliseconds
            const expirationTime = payload.exp * 1000;
            const currentTime = Date.now();

            return currentTime >= expirationTime;
        } catch (error) {
            console.error('Error checking token expiration:', error);
            return true; // Consider invalid tokens as expired
        }
    }

    /**
     * Request password reset - returns user_id
     */
    requestPasswordReset(email: string): Observable<ForgotPasswordResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.auth.forgotPasswordRequest}`;
        const body: ForgotPasswordRequest = { email };

        return this.http.post<ForgotPasswordResponse>(url, body).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Resend OTP code
     */
    resendOtp(userId: string): Observable<ResendOtpResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.auth.forgotPasswordResendOtp}`;
        const body: ResendOtpRequest = { user_id: userId };

        return this.http.post<ResendOtpResponse>(url, body).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Verify OTP code
     */
    verifyOtp(userId: string, otpCode: string): Observable<VerifyOtpResponse> {
        const url = `${environment.apiUrl}${environment.endpoints.auth.forgotPasswordVerifyOtp}`;
        const body: VerifyOtpRequest = { user_id: userId, otp_code: otpCode };

        return this.http.post<VerifyOtpResponse>(url, body).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Reset password with new password
     */
    resetPassword(resetToken: string, newPassword: string, confirmPassword: string): Observable<any> {
        const url = `${environment.apiUrl}${environment.endpoints.auth.forgotPasswordReset}`;
        const body: ResetPasswordRequest = {
            reset_token: resetToken,
            new_password: newPassword,
            new_password_confirmation: confirmPassword
        };

        return this.http.post<any>(url, body).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Store JWT token
     */
    private setToken(token: string): void {
        localStorage.setItem(this.TOKEN_KEY, token);
    }

    /**
     * Store user data
     */
    private setUser(user: AdminUser): void {
        localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }

    /**
     * Get user from storage
     */
    private getUserFromStorage(): AdminUser | null {
        const userJson = localStorage.getItem(this.USER_KEY);
        if (userJson) {
            try {
                return JSON.parse(userJson);
            } catch {
                return null;
            }
        }
        return null;
    }

    /**
     * Handle HTTP errors
     */
    private handleError(error: HttpErrorResponse): Observable<never> {
        let errorMessage = 'Une erreur est survenue';

        if (error.error instanceof ErrorEvent) {
            // Client-side error
            errorMessage = `Erreur: ${error.error.message}`;
        } else {
            // Server-side error
            if (error.error && error.error.message) {
                errorMessage = error.error.message;
            } else if (error.status === 0) {
                errorMessage = 'Impossible de contacter le serveur';
            } else if (error.status === 401) {
                errorMessage = 'Email ou mot de passe incorrect';
            } else if (error.status === 404) {
                errorMessage = 'Ressource non trouvée';
            } else if (error.status === 500) {
                errorMessage = 'Erreur serveur, veuillez réessayer plus tard';
            } else {
                errorMessage = `Erreur ${error.status}: ${error.statusText}`;
            }
        }

        return throwError(() => ({
            success: false,
            message: errorMessage,
            statusCode: error.status,
        } as ApiError));
    }
}
