import { AuthService } from '../services/auth.service';

/**
 * Application Initializer Factory
 * Validates authentication state when the application starts
 * Clears invalid or expired tokens before the app fully loads
 */
export function initializeApp(authService: AuthService) {
    return (): Promise<void> => {
        return new Promise((resolve) => {
            // Initialize auth state (validates token, clears if invalid/expired)
            authService.initializeAuth();
            resolve();
        });
    };
}
