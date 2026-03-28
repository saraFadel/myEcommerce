import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IProduct } from '../models/product.model';
import { enviornment } from '../../../enviornments/enviornments';
import { AuthService } from './auth.service';
import { BehaviorSubject, filter, map, Observable, of, switchMap, take, tap } from 'rxjs';
import { ICartItem, ICartRes } from '../models/cart.model';

interface IMessageRes {
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  cart$!: Observable<ICartItem[]>;
  cartCount$!: Observable<number>;
  totalPrice$!: Observable<number>;
  cartItems$!: Observable<number>;

  private guestCartSubject = new BehaviorSubject<ICartItem[]>(
    JSON.parse(localStorage.getItem('guestCart') || '[]')
  );
  private userCartSubject = new BehaviorSubject<ICartItem[]>([]);

  private apiURL = `${enviornment.apiURL}cart`;

  constructor(private _http: HttpClient, private _authService: AuthService) {
    this.cart$ = this._authService.userData$.pipe(
      switchMap((user) => (user ? this.userCartSubject : this.guestCartSubject))
    );

    this._authService.userData$.subscribe((user) => {
      if (user && user._id) {
        this.mergeGuestCart(user._id).subscribe({
          next: () => this.getUserCart().subscribe(),
          error: () => this.getUserCart().subscribe(),
        });
      } else {
        this.userCartSubject.next([]);
      }
    });

    this.cartItems$ = this.cart$.pipe(map((items) => (items ?? []).length));
    
    this.cartCount$ = this.cart$.pipe(
      map((items) => (items ?? []).reduce((acc, item) => acc + (item.quantity || 0), 0))
    );

    this.totalPrice$ = this.cart$.pipe(
      map((items) =>
        (items ?? []).reduce((acc, item) => {
          const price = item.productDetails?.price ?? 0;
          const quantity = item.quantity ?? 0;
          return acc + price * quantity;
        }, 0)
      )
    );
  }

  addGuestItem(product: IProduct, quantity: number = 1): void {
    const currentCart = this.guestCartSubject.value;
    const existingItemIndex = currentCart.findIndex(
      (item) => item.productDetails._id === product._id
    );

    let updatedCart: ICartItem[];

    if (existingItemIndex > -1) {
      updatedCart = currentCart.map((item, index) =>
        index === existingItemIndex
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      const newItem: ICartItem = {
        productDetails: product,
        quantity,
        price: product.price,
      };
      updatedCart = [...currentCart, newItem];
    }

    this.updateGuestCart(updatedCart);
  }

  updateGuestCart(newCart: ICartItem[]): void {
    localStorage.setItem('guestCart', JSON.stringify(newCart));
    this.guestCartSubject.next(newCart);
  }

  updateGCartQuantity(productId: string, newQuantity: number): void {
    const currentCart = this.guestCartSubject.value;
    const updatedCart = currentCart.map((item) =>
      item.productDetails._id === productId ? { ...item, quantity: newQuantity } : item
    );
    this.updateGuestCart(updatedCart);
  }

  removeGuestItem(productId: string): void {
    const currentCart = this.guestCartSubject.value;
    const updatedCart = currentCart.filter((item) => item.productDetails._id !== productId);
    this.updateGuestCart(updatedCart);
  }

  clearGuestCart(): void {
    localStorage.removeItem('guestCart');
    this.guestCartSubject.next([]);
  }

  getGuestCart(): Observable<ICartItem[]> {
    const cart: ICartItem[] = JSON.parse(localStorage.getItem('guestCart') || '[]');
    return of(cart);
  }

  mergeGuestCart(userId: string): Observable<ICartRes | null> {
    const guestItems = JSON.parse(localStorage.getItem('guestCart') || '[]');
    if (guestItems.length === 0) return of(null);

    return this._http.post<ICartRes>(`${this.apiURL}/merge`, { userId, items: guestItems }).pipe(
      tap((res) => {
        this.userCartSubject.next(res.data.products);
        this.clearGuestCart();
      })
    );
  }

  getUserCart(): Observable<ICartRes | null> {
    return this._authService.userData$.pipe(
      take(1),
      switchMap((user) => {
        if (!user?._id) return of(null);
        return this._http.get<ICartRes>(`${this.apiURL}/${user._id}`);
      }),
      tap((res) => {
        if (res?.data) {
          this.userCartSubject.next(res.data.products);
        }
      })
    );
  }

  addToCart(product: IProduct, quantity: number = 1): Observable<ICartRes> {
    const token = this._authService.getToken();

    if (token) {
      return this._authService.userData$.pipe(
        filter((user) => !!user),
        take(1),
        switchMap((user) => {
          const data = {
            userId: user?._id,
            productDetails: product._id,
            quantity,
            price: product.price,
          };
          return this._http.post<ICartRes>(this.apiURL, data);
        }),
        tap((res) => {
          if (res?.data?.products) {
            this.userCartSubject.next(res.data.products);
          }
        })
      );
    } else {
      this.addGuestItem(product, quantity);
      const guestResponse: ICartRes = {
        message: 'Added to guest local cart',
        data: {
          _id: 'guest',
          userId: 'guest',
          products: this.guestCartSubject.value,
          totalPrice: this.guestCartSubject.value.reduce(
            (acc, item) => acc + (item.price ?? 0) * (item.quantity ?? 0),
            0
          ),
        },
      };
      return of(guestResponse);
    }
  }

  removeItem(productId: string): Observable<ICartRes | IMessageRes> {
    if (this._authService.getToken()) {
      return this._authService.userData$.pipe(
        filter((user) => !!user),
        take(1),
        switchMap((user) => {
          const options = {
            body: {
              userId: user?._id,
              productId: productId,
            },
          };
          return this._http.delete<ICartRes>(`${this.apiURL}/item`, options);
        }),
        tap((res) => {
          if (res?.data?.products) {
            this.userCartSubject.next(res.data.products);
          }
        })
      );
    } else {
      this.removeGuestItem(productId);
      return of({ message: 'Removed from guest local cart' });
    }
  }

  updateQuantity(
    productId: string,
    newQuantity: number
  ): Observable<ICartRes | IMessageRes> {
    if (newQuantity < 1) {
      return this.removeItem(productId);
    }

    if (this._authService.getToken()) {
      return this._authService.userData$.pipe(
        filter((user) => !!user),
        take(1),
        switchMap((user) => {
          const body = {
            userId: user?._id,
            productId: productId,
            quantity: newQuantity,
          };
          return this._http.patch<ICartRes>(this.apiURL, body);
        }),
        tap((res) => {
          if (res?.data?.products) {
            this.userCartSubject.next(res.data.products);
          }
        })
      );
    } else {
      this.updateGCartQuantity(productId, newQuantity);
      return of({ message: 'Guest quantity updated locally' });
    }
  }

  clearCart(): void {
    if (this._authService.getToken()) {
      this._http.delete<IMessageRes>(`${this.apiURL}/clear`).subscribe({
        next: () => {
          this.userCartSubject.next([]);
        },
        error: (err: { message?: string }) => console.error('Failed to clear user cart', err),
      });
    } else {
      this.clearGuestCart();
    }
  }
}
