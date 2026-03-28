import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { IUserData } from '../../core/models/user.model';
import { CommonModule } from '@angular/common';
import { Order } from './order/order';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, Order, RouterOutlet],
  templateUrl: './account.html',
  styleUrl: './account.css'
})
export class Account implements OnInit {
  profileForm: FormGroup;
  userId: string | null = null;
  message = '';
  isError = false;

  constructor(
    private fb: FormBuilder,
    private _userService: UserService,
    private _authService: AuthService
  ) {
    // Initialize form
    this.profileForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: [{ value: '', disabled: true }], // Email locked for security
      address: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    // 1. Get User ID from Auth Stream
    this._authService.userData$.subscribe(user => {
      if (user && user._id) {
        this.userId = user._id;
        this.loadProfile();
      }
    });
  }

  loadProfile() {
    if (!this.userId) return;
    
    this._userService.getProfile(this.userId).subscribe({
      next: (res) => {
        this.profileForm.patchValue({
          name: res.data.name,
          email: res.data.email,
          address: res.data.address
        });
      },
      error: (err) => this.showFeedback(err, true)
    });
  }

  onUpdate() {
    if (this.profileForm.invalid || !this.userId) return;

    this._userService.updateProfile(this.userId, this.profileForm.value).subscribe({
      next: () => this.showFeedback('Profile updated successfully!'),
      error: (err) => this.showFeedback(err, true)
    });
  }

  onDeleteAccount() {
    if (!this.userId) return;

    const confirmDelete = confirm("Are you sure? This will disable your account and log you out.");
    
    if (confirmDelete) {
      this._userService.softDeleteUser(this.userId).subscribe({
        next: () => {
          alert('Account disabled.');
          this._authService.logout(); 
        },
        error: (err) => this.showFeedback(err, true)
      });
    }
  }

  private showFeedback(msg: string, error = false) {
    this.message = msg;
    this.isError = error;
    setTimeout(() => this.message = '', 3000); // Clear after 3s
  }
}
