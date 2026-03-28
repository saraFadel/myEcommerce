import { Component, OnInit } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CommonModule, AsyncPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { TestimonialService } from '../../core/services/testimonial.service';
import { ITestimonial, IMessageRes } from '../../core/models/testimonial.model';

@Component({
  selector: 'app-testimonials-admin',
  standalone: true,
  imports: [CommonModule, AsyncPipe, DatePipe, TitleCasePipe],
  templateUrl: './testimonials-admin.html',
  styleUrl: './testimonials-admin.css'
})
export class TestimonialsAdmin implements OnInit {
  testimonials$!: Observable<ITestimonial[]>;

  constructor(private testimonialService: TestimonialService) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.testimonials$ = this.testimonialService.getAllForAdmin().pipe(
      map(res => res.data)
    );
  }

  changeStatus(id: string, status: 'approved' | 'rejected' | 'pending'): void {
    this.testimonialService.updateStatus(id, status).subscribe({
      next: (res: IMessageRes) => {
        console.log(res.message);
        this.loadAll();
      },
      error: (err: string) => console.error("Update failed", err)
    });
  }
}
