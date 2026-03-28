import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CartService } from '../../core/services/cart.service';
import { ICartItem, ICartRes } from '../../core/models/cart.model';
import { map, Observable, startWith, take } from 'rxjs';
import { AsyncPipe, CommonModule, CurrencyPipe } from '@angular/common';
import { enviornment } from '../../../enviornments/enviornments';
import { Router, RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { IOrderPayload } from '../../core/models/order.model';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-cart',
  imports: [AsyncPipe, RouterLink, CurrencyPipe, CommonModule, ReactiveFormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})

export class Cart  implements OnInit{

  cart$: Observable<ICartItem[]>;
  cartItems$: Observable<number>;
  userCart$!: Observable<ICartRes | null>
  totalPrice$: Observable<number>;
  finalTotal$: Observable<number>;
  shippingFee: number = 25;

  checkoutForm!: FormGroup;

  staticURL = enviornment.staticFilesURL;

  constructor(
    private _cartService: CartService, 
    private _orderService:OrderService, 
    private _router: Router,
    private fb: FormBuilder, 
    private _authService: AuthService) {

    this.cart$ = this._cartService.cart$;
    this.cartItems$ = this._cartService.cartItems$;
    this.totalPrice$ = this._cartService.totalPrice$;
    this.finalTotal$ = this.totalPrice$.pipe(map(price => price + this.shippingFee));

  }

  ngOnInit() {
    this.checkoutForm = this.fb.group({
      address: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  
  removeItem(productId: string) {
    this._cartService.removeItem(productId).subscribe({
      next: (res) => {
        console.log('Item removed!', res);
      },
      error: (err) => console.error('Delete failed', err)
    });
  }


  updateQuantity(item: ICartItem, change: number) {
  const newQty = item.quantity + change;
  
  this._cartService.updateQuantity(item.productDetails._id, newQty).subscribe({
    error: (err) => {
      console.error('Failed to update quantity', err);
    }
  });
  }


  placeOrder() {

    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    if (!this._authService.getToken()) {
      alert('Please login to place an order');
      this._router.navigate(['/login']);
      return;
    }

    this.cart$.pipe(take(1)).subscribe(items => {
      const payload: IOrderPayload = {
        items: items.map(item => ({
          productId: item.productDetails._id,
          quantity: item.quantity
        })),
        address: this.checkoutForm.value.address,
      };

      this._orderService.createOrder(payload).subscribe({
        next: (res) => {
          this._cartService.clearCart();
          alert('Order placed successfully!');
          this._router.navigate(['/account']); 
        },
        error: (err) => {
          console.error(err);
          alert(err.error?.message || 'Order failed. Please check stock.');
        }
      });
    });
  }


}
