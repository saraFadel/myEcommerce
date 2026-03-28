import { Component, OnInit } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CommonModule, AsyncPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { TestimonialService } from '../../core/services/testimonial.service';

@Component({
  selector: 'app-testimonials-admin',
  standalone: true,
  imports: [CommonModule, AsyncPipe, DatePipe, TitleCasePipe],
  templateUrl: './testimonials-admin.html',
  styleUrl: './testimonials-admin.css'
})
export class TestimonialsAdmin implements OnInit {
  testimonials$!: Observable<any[]>;

  constructor(private testimonialService: TestimonialService) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll() {
    // Fetches all testimonials (Pending, Approved, Rejected)
    this.testimonials$ = this.testimonialService.getAllForAdmin().pipe(
      map(res => res.data)
    );
  }

  changeStatus(id: string, status: 'approved' | 'rejected' | 'pending') {
    this.testimonialService.updateStatus(id, status).subscribe({
      next: () => {
        this.loadAll(); // Refresh the list after status change
      },
      error: (err) => console.error("Update failed", err)
    });
  }
}
