import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Auth Interceptor - Automatically adds JWT token to HTTP requests
 * Handles 401 errors by logging out the user
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);

    // Skip token only for public auth endpoints (NOT logout - it needs the token)
    const isPublicEndpoint =
        req.url.includes('/auth/login') ||
        req.url.includes('/auth/forget-password');

    const isLogoutEndpoint = req.url.includes('/auth/logout');

    // Clone request and add Authorization header if token exists
    let authReq = req;

    if (!isPublicEndpoint) {
        const token = authService.getToken();

        if (token) {
            authReq = req.clone({
                setHeaders: {
                    Authorization: `Bearer ${token}`
                }
            });
        }
    }

    // Handle response and catch 401 errors
    return next(authReq).pipe(
        catchError((error) => {
            // If 401 Unauthorized, force logout (skip for logout endpoint to prevent loop)
            if (error.status === 401 && !isPublicEndpoint && !isLogoutEndpoint) {
                authService.forceLogout();
            }

            return throwError(() => error);
        })
    );
};
