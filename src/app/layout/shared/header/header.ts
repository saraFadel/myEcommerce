import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ITokenData } from '../../../core/models/auth.model';
import { AsyncPipe } from '@angular/common';
import { Observable } from 'rxjs';
import { enviornment } from '../../../../enviornments/enviornments';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, AsyncPipe],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  myUserData$: Observable<ITokenData | null>
  cartCount$!: Observable<number>
  logo = enviornment.logo
  constructor(private _authService:AuthService, private _cartService: CartService){
    this.myUserData$ = this._authService.userData$
    this.cartCount$ = this._cartService.cartCount$
  }


  logout(){
    this._authService.logout();
  }

}
