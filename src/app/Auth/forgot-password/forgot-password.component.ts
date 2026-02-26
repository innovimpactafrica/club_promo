import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ForgotPasswordResponse, ApiError } from '../../core/models/api.models';

@Component({
    selector: 'app-forgot-password',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './forgot-password.component.html',
    styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);

    forgotPasswordForm!: FormGroup;
    isLoading = false;
    errorMessage = '';
    successMessage = '';

    ngOnInit(): void {
        this.forgotPasswordForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]]
        });
    }

    onSubmit(): void {
        if (this.forgotPasswordForm.invalid) {
            this.markFormGroupTouched(this.forgotPasswordForm);
            return;
        }

        this.isLoading = true;
        this.errorMessage = '';
        this.successMessage = '';

        const email = this.forgotPasswordForm.value.email;

        this.authService.requestPasswordReset(email).subscribe({
            next: (response: ForgotPasswordResponse) => {
                this.isLoading = false;
                if (response.user_id) {
                    this.successMessage = 'Un code OTP a ete envoye a votre email';
                    setTimeout(() => {
                        this.router.navigate(['/auth/verify-otp'], {
                            queryParams: { userId: response.user_id }
                        });
                    }, 1500);
                }
            },
            error: (error: ApiError) => {
                this.isLoading = false;
                this.errorMessage = error.message || 'Une erreur est survenue';
            }
        });
    }

    private markFormGroupTouched(formGroup: FormGroup): void {
        Object.keys(formGroup.controls).forEach(key => {
            const control = formGroup.get(key);
            control?.markAsTouched();
        });
    }

    get email() {
        return this.forgotPasswordForm.get('email');
    }
}
