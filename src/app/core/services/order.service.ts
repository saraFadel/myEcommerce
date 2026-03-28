import { Injectable } from '@angular/core';
import { enviornment } from '../../../enviornments/enviornments';
import { HttpClient } from '@angular/common/http';
import { IOrderListRes, IOrderPayload, IOrderRes } from '../models/order.model'
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})

export class OrderService {
  private apiURL = `${enviornment.apiURL}order`;

  constructor(private http: HttpClient) {}

  createOrder(orderData: IOrderPayload): Observable<IOrderRes> {
    return this.http.post<IOrderRes>(`${this.apiURL}`, orderData);
  }

  getUserOrders(): Observable<IOrderListRes> {
    return this.http.get<IOrderListRes>(`${this.apiURL}/myOrders`);
  }

  getAllOrders(): Observable<IOrderListRes> {
    return this.http.get<IOrderListRes>(`${this.apiURL}`);
  }

  approveOrder(id: string): Observable<IOrderRes> {
    return this.http.patch<IOrderRes>(`${this.apiURL}/${id}/approve`, {});
  }

  // NEW: Handles Shipped, Delivered, and Rejected statuses
  updateStatus(id: string, status: 'Shipped' | 'Delivered' | 'Rejected'): Observable<IOrderRes> {
    return this.http.patch<IOrderRes>(`${this.apiURL}/${id}/status`, { status });
  }

  cancelByUser(id: string): Observable<IOrderRes> {
    return this.http.patch<IOrderRes>(`${this.apiURL}/${id}/userCancel`, {});
  }

  cancelByAdmin(id: string): Observable<IOrderRes> {
    return this.http.patch<IOrderRes>(`${this.apiURL}/${id}/adminCancel`, {});
  }
}
