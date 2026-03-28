import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../core/services/product.service';
import { UserService } from '../../core/services/user.service'; // Import your services
import { OrderService } from '../../core/services/order.service';
import { map, Observable } from 'rxjs';
import { AsyncPipe, DatePipe } from '@angular/common';

@Component({
  selector: 'app-home-admin',
  standalone: true,
  imports: [AsyncPipe, DatePipe],
  templateUrl: 'home-admin.html',
  styleUrl: 'home-admin.css'
})
export class HomeAdmin implements OnInit {
  productCount$!: Observable<number>;
  userCount$!: Observable<number>;   // Added
  orderCount$!: Observable<number>;  // Added
  currentDate = new Date();

  constructor(
    private productService: ProductService,
    private userService: UserService,   // Inject User Service
    private orderService: OrderService  // Inject Order Service
  ) {}

  ngOnInit(): void {
    // Products count
    this.productCount$ = this.productService.getAllProducts().pipe(
      map(res => res.data.length)
    );

    // Users count - Adjust method name based on your service
    this.userCount$ = this.userService.getAllUsers().pipe(
      map(res => res.data.length)
    );

    // Orders count - Adjust method name based on your service
    this.orderCount$ = this.orderService.getAllOrders().pipe(
      map(res => res.data.length)
    );
  }
}
