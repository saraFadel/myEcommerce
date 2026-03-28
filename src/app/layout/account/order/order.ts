import { ChangeDetectorRef, Component, OnInit } from '@angular/core'; // Import OnInit
import { OrderService } from '../../../core/services/order.service';
import { CommonModule } from '@angular/common'; // Add CurrencyPipe
import { IOrder } from '../../../core/models/order.model'; // Import your interface
import { map, Observable } from 'rxjs';
import { enviornment } from '../../../../enviornments/enviornments';

@Component({
  selector: 'app-order',
  imports: [CommonModule],
  templateUrl: './order.html',
  styleUrl: './order.css',
})

export class Order implements OnInit {
  orders$!: Observable<IOrder[]>;
  staticURL = enviornment.staticFilesURL;

  constructor(private _orderService: OrderService, private _cdr:ChangeDetectorRef) { }

  ngOnInit(): void {
    this.loadUserOrders();
  }

  loadUserOrders() {
    this.orders$ = this._orderService.getUserOrders().pipe(
      map(res => res.data)
    );
    this._cdr.detectChanges();

  }

  cancelMyOrder(orderId: string) {
    if (confirm('Are you sure you want to cancel this order?')) {
      this._orderService.cancelByUser(orderId).subscribe({
        next: () => {
          alert('Order cancelled successfully.');
          this.loadUserOrders(); // Refresh stream
        },
        error: (err) => alert(err.error?.message || 'Cancellation failed')
      });
    }
  }

  getStepIndex(status: string): number {
    const steps = ['Pending', 'Prepared', 'Shipped', 'Delivered'];
    const index = steps.indexOf(status);

    if (status.includes('Cancelled') || status === 'Rejected') return -1;

    return index;
  }

  isCompleted(currentIndex: number, status: string): boolean {
    const orderIndex = this.getStepIndex(status);
    return orderIndex !== -1 && currentIndex < orderIndex;
  }

  isActive(currentIndex: number, status: string): boolean {
    this._cdr.detectChanges();
    return currentIndex === this.getStepIndex(status);

  }
}

