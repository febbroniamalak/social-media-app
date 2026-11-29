import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../core/auth/services/auth.service';

@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.css',
})
export class ChangePasswordComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);

  loading = signal(false);
  showPassword = false;
  showNewPassword = false;
  showRePassword = false;

  changeForm = new FormGroup(
    {
      password: new FormControl('', Validators.required),
      newPassword: new FormControl('', [
        Validators.required,
        Validators.pattern(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/),
      ]),
      rePassword: new FormControl('', Validators.required),
    },
    { validators: [this.confirmPassword] },
  );

  confirmPassword(group: AbstractControl) {
    const newPassword = group.get('newPassword')?.value;
    const rePassword = group.get('rePassword')?.value;

    return rePassword && newPassword !== rePassword ? { mismatch: true } : null;
  }

  submitForm(): void {
    if (this.changeForm.invalid) {
      this.changeForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { password, newPassword } = this.changeForm.value;

    this.authService.changePassword({ password, newPassword }).subscribe({
      next: (res) => {
        const token = res.data?.token ?? res.token;
        if (token) {
          localStorage.setItem('socialToken', token);
        }

        this.toastr.success('Password changed successfully', 'social');
        this.changeForm.reset();
        this.loading.set(false);
        this.router.navigate(['/profile']);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }
}
