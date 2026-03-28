import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { enviornment } from '../../../enviornments/enviornments';
import { IProduct } from '../../core/models/product.model';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-product',
  imports: [RouterLink],
  templateUrl: './product.html',
  styleUrl: './product.css',
})
export class Product implements OnInit{
  @Input() myProduct!: IProduct;

  isStockLess5: Boolean = false;
  isOutStock: Boolean = false;

  constructor(private _cartService: CartService, private _authService: AuthService){}

  staticURL = enviornment.staticFilesURL;

  ngOnInit(): void {
    if(this.myProduct){
      this.isStockLess5 = this.myProduct.stock <5 && this.myProduct.stock !== 0;
      this.isOutStock = this.myProduct.stock == 0; 
    }
  }

  addToCart(){
    const token = this._authService.getToken();
    if(token){
      console.log('product added to cart from user');
      
      this._cartService.addToCart(this.myProduct).subscribe({
    next: (res) => console.log('Success!', res),
    error: (err) => console.error('Error!', err)
  });
    }else
      this._cartService.addGuestItem(this.myProduct);

  }


}
