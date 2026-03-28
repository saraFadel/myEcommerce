import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { enviornment } from '../../../enviornments/enviornments';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ICanComponentDeActivate } from '../../core/models/canDeactivate.model';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements ICanComponentDeActivate {
  private _router = inject(Router);
  private cdr = inject(ChangeDetectorRef); 
  private _userService = inject(UserService); 

  logo = enviornment.logo;
  isSubmitted = false;
  errorMessage: string | null = null; 

  signUpForm: FormGroup = new FormGroup({
    name: new FormControl('', { 
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(10)], 
      nonNullable: true 
    }),
    email: new FormControl('', { 
      validators: [Validators.required, Validators.email], 
      nonNullable: true 
    }),
    password: new FormControl('', { 
      validators: [Validators.required, Validators.minLength(8)], 
      nonNullable: true 
    }),
    address: new FormControl('', { 
      validators: [Validators.required], 
      nonNullable: true 
    })
  });

  canDeactivate() {
    if (this.signUpForm.dirty && !this.isSubmitted) {
      return confirm('Are you sure you want to leave without completing sign up form?');
    }
    return true;
  }

  onSubmit() {
    if (this.signUpForm.valid) {
      this.errorMessage = null;
      this._userService.register(this.signUpForm.value).subscribe({
        next: (res) => {
          this.isSubmitted = true;
          this._router.navigate(['/login']);
        },
        error: (msg) => {
          this.errorMessage = msg
          this.cdr.detectChanges(); 
      }
      });
    }
  }
}
