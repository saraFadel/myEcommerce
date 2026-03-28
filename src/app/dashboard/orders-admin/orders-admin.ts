import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { combineLatest, map, Observable, startWith } from 'rxjs';
import { IOrder } from '../../core/models/order.model';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { OrderService, OrderUpdateStatus } from '../../core/services/order.service';
import { AsyncPipe, CurrencyPipe, DatePipe, SlicePipe, UpperCasePipe } from '@angular/common';
import { enviornment } from '../../../enviornments/enviornments';

interface ApiError {
  error?: {
    message?: string;
  };
}

@Component({
  selector: 'app-orders-admin',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, AsyncPipe, SlicePipe, UpperCasePipe],
  templateUrl: './orders-admin.html',
  styleUrl: './orders-admin.css',
})
export class OrdersAdmin implements OnInit {
  allOrders$!: Observable<IOrder[]>;
  filteredOrders$!: Observable<IOrder[]>;
  
  statusFilter = new FormControl<string>('All', { nonNullable: true });
  startDate = new FormControl<string>('', { nonNullable: true });
  endDate = new FormControl<string>('', { nonNullable: true });
  
  selectedOrder: IOrder | null = null;
  staticURL = enviornment.staticFilesURL;

  constructor(private _orderService: OrderService, private _cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.allOrders$ = this._orderService.getAllOrders().pipe(map(res => res.data));

    this.filteredOrders$ = combineLatest([
      this.allOrders$,
      this.statusFilter.valueChanges.pipe(startWith(this.statusFilter.value)),
      this.startDate.valueChanges.pipe(startWith(this.startDate.value)),
      this.endDate.valueChanges.pipe(startWith(this.endDate.value))
    ]).pipe(
      map(([orders, status, start, end]: [IOrder[], string, string, string]) => {
        return orders.filter(order => {
          const matchesStatus = status === 'All' || order.status === status;
          const orderDate = new Date(order.createdAt).setHours(0, 0, 0, 0);
          const startVal = start ? new Date(start).setHours(0, 0, 0, 0) : null;
          const endVal = end ? new Date(end).setHours(0, 0, 0, 0) : null;
          const matchesStart = !startVal || orderDate >= startVal;
          const matchesEnd = !endVal || orderDate <= endVal;
          return matchesStatus && matchesStart && matchesEnd;
        });
      })
    );
  }

  onUpdateStatus(id: string, status: OrderUpdateStatus): void {
    this._orderService.updateStatus(id, status).subscribe({
      next: () => {
        this.loadOrders();
        this._cdr.detectChanges();
      }
    });
  }

  onApprove(id: string): void {
    this._orderService.approveOrder(id).subscribe({
      next: () => {
        this.loadOrders();
        this._cdr.detectChanges();
      }
    });
  }

  onCancelAdmin(id: string): void {
    if (confirm('Are you sure you want to cancel this order as an Admin?')) {
      this._orderService.cancelByAdmin(id).subscribe({
        next: () => this.loadOrders(),
        error: (err: ApiError) => alert(err.error?.message || 'Admin cancellation failed')
      });
    }
  }

  clearDateFilters(): void {
    this.startDate.setValue('');
    this.endDate.setValue('');
  }

  openDetails(order: IOrder): void {
    this.selectedOrder = order;
  }

  getStatusColor(status: IOrder['status']): string {
    if (status.includes('Cancelled') || status === 'Rejected') return '#f75c5c'; 
    switch (status) {
      case 'Pending': return '#ebd375'; 
      case 'Prepared': return '#47677c';
      case 'Shipped': return '#7388ce';
      case 'Delivered': return '#60a077';
      default: return '#9ec1e4';
    }
  }
}
