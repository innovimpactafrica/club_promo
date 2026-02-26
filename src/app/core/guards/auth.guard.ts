import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Auth Guard - Protects routes from unauthorized access
 * Validates token and redirects to login if invalid/expired
 */
export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    // Check if user is authenticated with valid, non-expired token
    if (authService.isAuthenticated()) {
        return true;
    }

    // Token is invalid or expired - clear it and redirect to login
    const token = authService.getToken();
    if (token) {
        console.warn('Invalid or expired token detected in guard, forcing logout');
        authService.forceLogout();
    } else {
        // No token, just redirect to login with return URL
        router.navigate(['/auth/login'], {
            queryParams: { returnUrl: state.url }
        });
    }

    return false;
};
