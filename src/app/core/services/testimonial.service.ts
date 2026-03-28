import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { enviornment } from '../../../enviornments/enviornments';

@Injectable({ providedIn: 'root' })

export class TestimonialService {
  private apiURL = enviornment.apiURL + 'testimonial';

  constructor(private _http: HttpClient) {}

  getApproved(): Observable<any> {
    return this._http.get(`${this.apiURL}/approved`);
  }

  submit(data: { content: string, rating: number }): Observable<any> {
    return this._http.post(this.apiURL, data);
  }

  getMyTestimonial(): Observable<any> {
    return this._http.get(`${this.apiURL}/me`);
  }

  deleteMyTestimonial(): Observable<any> {
    return this._http.delete(`${this.apiURL}/me`);
  }

  getAllForAdmin(): Observable<any> {
  return this._http.get(`${this.apiURL}/all`); 
  }

  updateStatus(id: string, status: string): Observable<any> {
    return this._http.patch(`${this.apiURL}/status/${id}`, { status });
  }
}

