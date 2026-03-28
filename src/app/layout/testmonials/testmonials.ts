import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TestimonialService } from '../../core/services/testimonial.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './testmonials.html',
  styleUrl: './testmonials.css',
})
export class Testmonials implements OnInit {
  testimonialForm: FormGroup;
  myTestimonial: any = null;
  loading = true;

  constructor(
    private fb: FormBuilder, 
    private testimonialService: TestimonialService, 
    private _cdr: ChangeDetectorRef
  ) {
    // 1. Initialize Form with Strict Validation
    this.testimonialForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(10)]],
      // Prevents numbers > 5 or < 1
      rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]]
    });
  }

  ngOnInit(): void {
    this.fetchMyTestimonial();
  }

  fetchMyTestimonial() {
    this.loading = true;
    this._cdr.detectChanges(); 

    this.testimonialService.getMyTestimonial().subscribe({
      next: (res) => {
        this.myTestimonial = res.data;
        this.loading = false;
        this._cdr.detectChanges();
      },
      error: (err) => {
        console.error("Fetch error:", err);
        this.myTestimonial = null;
        this.loading = false;
        this._cdr.detectChanges();
      }
    });
  }

  submit() {
    // 2. Extra Safety Check for Rating
    const rating = this.testimonialForm.get('rating')?.value;
    if (rating > 5 || rating < 1) {
      alert("Rating must be between 1 and 5");
      return;
    }

    if (this.testimonialForm.invalid) {
      this.testimonialForm.markAllAsTouched();
      return;
    }

    this.testimonialService.submit(this.testimonialForm.value).subscribe({
      next: () => {
        // 3. Reset Form immediately so it's clean for next time
        this.testimonialForm.reset({ rating: 5, content: '' });
        this.fetchMyTestimonial(); // Refresh to show the "Pending" card
      }
    });
  }

  delete() {
    if (confirm('Are you sure you want to delete your testimonial?')) {
      this.testimonialService.deleteMyTestimonial().subscribe({
        next: () => {
          this.myTestimonial = null;
          this.loading = false;
          
          // 4. Force Reset Form so the "Submit" button works for a new entry
          this.testimonialForm.reset({ rating: 5, content: '' });
          
          this._cdr.detectChanges();
        },
        error: (err) => {
          console.error("Delete error:", err);
          this._cdr.detectChanges();
        }
      });
    }
  }
}
