import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ICategoriesRes, ICategory, ICategoryRes } from '../models/category.model';
import { enviornment } from '../../../enviornments/enviornments';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CategoryServive {
 private apiURL = enviornment.apiURL + 'category';

  constructor(private _http: HttpClient) {}

  createCategory(categoryData: Partial<ICategory>): Observable<ICategoryRes> {
    return this._http.post<ICategoryRes>(this.apiURL, categoryData);
  }

  updateCategory(id: string, categoryData: Partial<ICategory>): Observable<ICategoryRes> {
    return this._http.patch<ICategoryRes>(`${this.apiURL}/${id}`, categoryData);
  }

  deleteCategory(id: string): Observable<ICategoryRes> {
    return this._http.delete<ICategoryRes>(`${this.apiURL}/${id}`);
  }

  getMainCategories(): Observable<ICategoriesRes> {
    return this._http.get<ICategoriesRes>(this.apiURL);
  }

  getSubCategories(parentId?: string): Observable<ICategoriesRes> {
    const subURL = parentId ? `/sub?parentId=${parentId}` : `/sub`;
    return this._http.get<ICategoriesRes>(this.apiURL + subURL);
  }

  getAllCategories(): Observable<ICategoriesRes> {
  return this._http.get<ICategoriesRes>(`${this.apiURL}/all`); 
}
}
