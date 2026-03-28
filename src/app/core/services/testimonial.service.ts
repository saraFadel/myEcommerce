import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { enviornment } from '../../../enviornments/enviornments';
import { ITestimonialRes, ITestimonialsRes, IMessageRes } from '../models/testimonial.model';

@Injectable({ providedIn: 'root' })
export class TestimonialService {
  private apiURL = enviornment.apiURL + 'testimonial';

  constructor(private _http: HttpClient) {}

  getApproved(): Observable<ITestimonialsRes> {
    return this._http.get<ITestimonialsRes>(`${this.apiURL}/approved`);
  }

  submit(data: { content: string, rating: number }): Observable<ITestimonialRes> {
    return this._http.post<ITestimonialRes>(this.apiURL, data);
  }

  getMyTestimonial(): Observable<ITestimonialRes> {
    return this._http.get<ITestimonialRes>(`${this.apiURL}/me`);
  }

  deleteMyTestimonial(): Observable<IMessageRes> {
    return this._http.delete<IMessageRes>(`${this.apiURL}/me`);
  }

  getAllForAdmin(): Observable<ITestimonialsRes> {
    return this._http.get<ITestimonialsRes>(`${this.apiURL}/all`);
  }

  updateStatus(id: string, status: string): Observable<IMessageRes> {
    return this._http.patch<IMessageRes>(`${this.apiURL}/status/${id}`, { status });
  }
}
