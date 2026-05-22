import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { NgOtpInputModule } from 'ng-otp-input';
import { AuthService } from '../../core/services/auth.service';
import { VerifyOtpResponse, ResendOtpResponse, ApiError } from '../../core/models/api.models';

@Component({
    selector: 'app-verify-otp',
    standalone: true,
    imports: [CommonModule, RouterLink, NgOtpInputModule],
    templateUrl: './verify-otp.component.html',
    styleUrls: ['./verify-otp.component.css']
})
export class VerifyOtpComponent implements OnInit, OnDestroy {
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);

    otpCode = '';
    isLoading = false;
    isResending = false;
    errorMessage = '';
    successMessage = '';
    userId = '';

    canResend = false;
    resendCountdown = 60;
    private countdownInterval: any;

    // ng-otp-input config
    otpConfig = {
        length: 4,
        allowNumbersOnly: true,
        inputClass: 'otp-input-box',
        containerClass: 'otp-container',
        disableAutoFocus: false,
        placeholder: '',
    };

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            this.userId = params['userId'];
            if (!this.userId) {
                this.router.navigate(['/auth/forgot-password']);
            }
        });

        this.startResendCountdown();
    }

    ngOnDestroy(): void {
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
        }
    }

    get isOtpComplete(): boolean {
        return this.otpCode.length === 4;
    }

    onOtpChange(otp: string): void {
        this.otpCode = otp;
        this.errorMessage = '';

        if (otp.length === 4) {
            this.onSubmit();
        }
    }

    onSubmit(): void {
        if (!this.isOtpComplete || this.isLoading) return;

        this.isLoading = true;
        this.errorMessage = '';
        this.successMessage = '';

        this.authService.verifyOtp(this.userId, this.otpCode).subscribe({
            next: (response: VerifyOtpResponse) => {
                this.isLoading = false;
                this.successMessage = 'Code verifie avec succes !';
                setTimeout(() => {
                    this.router.navigate(['/auth/reset-password'], {
                        queryParams: { token: response.reset_token }
                    });
                }, 1000);
            },
            error: (error: ApiError) => {
                this.isLoading = false;
                this.errorMessage = error.message || 'Code OTP invalide';
                this.otpCode = '';
            }
        });
    }

    resendOtp(): void {
        if (!this.canResend || this.isResending) return;

        this.isResending = true;
        this.errorMessage = '';
        this.successMessage = '';

        this.authService.resendOtp(this.userId).subscribe({
            next: (_response: ResendOtpResponse) => {
                this.isResending = false;
                this.successMessage = 'Un nouveau code a ete envoye a votre email';
                this.canResend = false;
                this.otpCode = '';
                this.startResendCountdown();
            },
            error: (error: ApiError) => {
                this.isResending = false;
                this.errorMessage = error.message || 'Erreur lors du renvoi du code';
            }
        });
    }

    private startResendCountdown(): void {
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
        }
        this.canResend = false;
        this.resendCountdown = 60;

        this.countdownInterval = setInterval(() => {
            this.resendCountdown--;
            if (this.resendCountdown <= 0) {
                this.canResend = true;
                clearInterval(this.countdownInterval);
            }
        }, 1000);
    }

    get formattedCountdown(): string {
        const minutes = Math.floor(this.resendCountdown / 60);
        const seconds = this.resendCountdown % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}
