import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { enviornment } from '../../../enviornments/enviornments';
import { IProductRes, IProductsRes } from '../models/product.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private apiURL = enviornment.apiURL + 'product';

  constructor(private _http: HttpClient) {}

  getAllProducts(): Observable<IProductsRes> {
    return this._http.get<IProductsRes>(this.apiURL);
  }

  getProductBySlug(slug: string): Observable<IProductRes> {
    return this._http.get<IProductRes>(this.apiURL + '/p/' + slug);
  }

  getRelatedProducts(slug: string, categoryId: string): Observable<IProductsRes> {
    return this._http.get<IProductsRes>(`${this.apiURL}/related/${categoryId}/${slug}`);
  }


  createProduct(data: FormData): Observable<IProductRes> {
    return this._http.post<IProductRes>(`${this.apiURL}`, data);
  }


  updateProduct(id: string, data: FormData): Observable<IProductRes> {
    return this._http.patch<IProductRes>(`${this.apiURL}/id/${id}`, data);
  }

  deleteProduct(id: string): Observable<IProductRes> {
    return this._http.delete<IProductRes>(`${this.apiURL}/id/${id}`);
  }
}
