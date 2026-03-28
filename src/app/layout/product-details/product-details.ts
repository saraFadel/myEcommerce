import { Component, OnInit } from '@angular/core';
import { map, Observable, shareReplay, switchMap } from 'rxjs';
import { IProduct } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { enviornment } from '../../../enviornments/enviornments';
import { ActivatedRoute } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { Product } from '../product/product';
import { NotFound } from '../../externalComponents/not-found/not-found';

@Component({
  selector: 'app-product-details',
  imports: [AsyncPipe, Product, NotFound],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit {

  myProduct$!: Observable<IProduct>
  relatedProducts$!: Observable<IProduct[]>

  staticLink = enviornment.staticFilesURL;
  slug = '';
  categoryId = '';
  isOutStock: boolean = false;
  isStockLess5: boolean = false;

  constructor(private _productAuth: ProductService, private _activatedRoute: ActivatedRoute) { }

  ngOnInit(): void {
    this.myProduct$ = this._activatedRoute.paramMap.pipe(
      map(params => params.get('slug')),
      switchMap(slug => {
        this.slug = slug || '';
        return this._productAuth.getProductBySlug(this.slug);
      }),
      map(res => {
        const product = res.data;
        this.categoryId = product.category?._id;
        this.isOutStock = product.stock === 0;
        this.isStockLess5 = product.stock > 0 && product.stock < 5;
        return product;
      }),
      shareReplay(1) //will prevent multiple API calls for the same product
    );

    this.relatedProducts$ = this.myProduct$.pipe(
      switchMap(product =>
        this._productAuth.getRelatedProducts(this.slug, product.category._id)
      ),
      map(res => res.data)
    );
  }


}
