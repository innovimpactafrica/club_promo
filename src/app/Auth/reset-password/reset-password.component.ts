import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ApiError } from '../../core/models/api.models';

@Component({
    selector: 'app-reset-password',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './reset-password.component.html',
    styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);

    resetPasswordForm!: FormGroup;
    isLoading = false;
    errorMessage = '';
    successMessage = '';
    resetToken = '';
    showPassword = false;
    showConfirmPassword = false;

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            this.resetToken = params['token'];
            if (!this.resetToken) {
                this.router.navigate(['/auth/forgot-password']);
            }
        });

        this.resetPasswordForm = this.fb.group({
            password: ['', [
                Validators.required,
                Validators.minLength(8),
                this.passwordStrengthValidator
            ]],
            confirmPassword: ['', Validators.required]
        }, {
            validators: this.passwordMatchValidator
        });
    }

    onSubmit(): void {
        if (this.resetPasswordForm.invalid) {
            this.markFormGroupTouched(this.resetPasswordForm);
            return;
        }

        this.isLoading = true;
        this.errorMessage = '';
        this.successMessage = '';

        const newPassword = this.resetPasswordForm.value.password;
        const confirmPassword = this.resetPasswordForm.value.confirmPassword;

        this.authService.resetPassword(this.resetToken, newPassword, confirmPassword).subscribe({
            next: () => {
                this.isLoading = false;
                this.successMessage = 'Mot de passe reinitialise avec succes';
                setTimeout(() => {
                    this.router.navigate(['/auth/login']);
                }, 2000);
            },
            error: (error: ApiError) => {
                this.isLoading = false;
                this.errorMessage = error.message || 'Une erreur est survenue';
            }
        });
    }

    togglePassword(): void {
        this.showPassword = !this.showPassword;
    }

    toggleConfirmPassword(): void {
        this.showConfirmPassword = !this.showConfirmPassword;
    }

    /**
     * Password strength validator
     * Requires: at least 8 chars, 1 uppercase, 1 lowercase, 1 number
     */
    private passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
        const value = control.value;
        if (!value) return null;

        const hasUpperCase = /[A-Z]/.test(value);
        const hasLowerCase = /[a-z]/.test(value);
        const hasNumber = /[0-9]/.test(value);

        const valid = hasUpperCase && hasLowerCase && hasNumber;

        return valid ? null : { passwordStrength: true };
    }

    /**
     * Password match validator
     */
    private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
        const password = control.get('password');
        const confirmPassword = control.get('confirmPassword');

        if (!password || !confirmPassword) return null;

        return password.value === confirmPassword.value ? null : { passwordMismatch: true };
    }

    private markFormGroupTouched(formGroup: FormGroup): void {
        Object.keys(formGroup.controls).forEach(key => {
            const control = formGroup.get(key);
            control?.markAsTouched();
        });
    }

    get password() {
        return this.resetPasswordForm.get('password');
    }

    get confirmPassword() {
        return this.resetPasswordForm.get('confirmPassword');
    }
}
