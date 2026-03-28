import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../core/services/product.service';
import { UserService } from '../../core/services/user.service';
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
  userCount$!: Observable<number>;   
  orderCount$!: Observable<number>;  
  currentDate = new Date();

  constructor(
    private productService: ProductService,
    private userService: UserService,   
    private orderService: OrderService 
  ) {}

  ngOnInit(): void {
    this.productCount$ = this.productService.getAllProducts().pipe(
      map(res => res.data.length)
    );

    this.userCount$ = this.userService.getAllUsers().pipe(
      map(res => res.data.length)
    );

    this.orderCount$ = this.orderService.getAllOrders().pipe(
      map(res => res.data.length)
    );
  }
}
