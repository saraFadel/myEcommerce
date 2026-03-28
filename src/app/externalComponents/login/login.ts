import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { enviornment } from '../../../enviornments/enviornments';
import { ILoginData } from '../../core/models/auth.model';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  constructor(private _authService: AuthService, private _router: Router, private _cdr :ChangeDetectorRef) { }
  logo = enviornment.logo
  errorMessage: string | null = null; 
  
  loginForm = new FormGroup({
    email: new FormControl('', { 
      validators: [Validators.required, Validators.email], 
      nonNullable: true 
    }),
    password: new FormControl('', { 
      validators: [Validators.required], 
      nonNullable: true 
    }),
  });



  onSubmit() {
    if (this.loginForm.valid) {
      this.errorMessage = null;

      const loginData: ILoginData = this.loginForm.getRawValue();
      this._authService.login(loginData).subscribe({
        next: (res) => {
          const decoded = this._authService.decodeToken(res.data);
          if (decoded.role === 'admin') {
            this._router.navigate(['/dashboard/admin']);
          } else {
            this._router.navigate(['/home']);
          }
        },
        error: (msg) => {
          this.errorMessage = msg;
          this._cdr.detectChanges();
        }
      });
    } else {
      this.loginForm.markAllAsTouched(); 
    }
  }

  onCancel() {
    this._router.navigate(['/home']);
  }

   clearError() {
    if (this.errorMessage) {
      this.errorMessage = null;
      this._cdr.detectChanges();
    }
  }
}
