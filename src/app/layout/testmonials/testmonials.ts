import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TestimonialService } from '../../core/services/testimonial.service';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { ITestimonial, IMessageRes } from '../../core/models/testimonial.model';

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './testmonials.html',
  styleUrl: './testmonials.css',
})
export class Testmonials implements OnInit {
  testimonialForm: FormGroup;
  myTestimonial: ITestimonial | null = null;
  approvedTestimonials: ITestimonial[] = [];
  loading = true;
  showForm = false;
  isGuest = true;
  starsArr = [1, 2, 3, 4, 5];

  constructor(
    private fb: FormBuilder, 
    private testimonialService: TestimonialService,
    private _authService: AuthService,
    private _cdr: ChangeDetectorRef
  ) {
    this.testimonialForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(10)]],
      rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]]
    });
  }

  ngOnInit(): void {
    this.isGuest = !this._authService.isLoggedIn();
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.testimonialService.getApproved().subscribe({
      next: (res) => {
        this.approvedTestimonials = res.data;
        this.loading = false;
        this._cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this._cdr.detectChanges();
      }
    });

    if (!this.isGuest) {
      this.testimonialService.getMyTestimonial().subscribe({
        next: (res) => {
          this.myTestimonial = res.data;
          this._cdr.detectChanges();
        },
        error: () => {
          this.myTestimonial = null;
        }
      });
    }
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
  }

  submit(): void {
    if (this.testimonialForm.invalid) {
      this.testimonialForm.markAllAsTouched();
      return;
    }

    this.testimonialService.submit(this.testimonialForm.value).subscribe({
      next: () => {
        this.testimonialForm.reset({ rating: 5, content: '' });
        this.showForm = false;
        this.loadData();
      }
    });
  }

  delete(): void {
    if (confirm('Are you sure you want to delete your testimonial?')) {
      this.testimonialService.deleteMyTestimonial().subscribe({
        next: (res: IMessageRes) => {
          console.log(res.message);
          this.myTestimonial = null;
          this.loadData();
        }
      });
    }
  }
}
