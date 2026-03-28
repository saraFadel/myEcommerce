import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { IFAQ, IFAQRes } from '../models/faq.model';
import { enviornment } from '../../../enviornments/enviornments';

@Injectable({
  providedIn: 'root'
})
export class FaqService {
  private readonly apiURL = `${enviornment.apiURL}faq`;

   private _refresh$ = new BehaviorSubject<void>(undefined);


  faqs$ = this._refresh$.pipe(
    switchMap(() => this.getAll())
  );

  constructor(private _http: HttpClient) {}

  refreshList() {
    this._refresh$.next();
  }
  
  getAll(): Observable<IFAQ[]> {
    return this._http.get<IFAQRes>(this.apiURL).pipe(
      map(res => res.data as IFAQ[])
    );
  }

  create(faq: Partial<IFAQ>): Observable<IFAQ> {
    return this._http.post<IFAQRes>(this.apiURL, faq).pipe(
      map(res => res.data as IFAQ) 
    );
  }

  update(id: string, faq: Partial<IFAQ>): Observable<IFAQ> {
    return this._http.patch<IFAQRes>(`${this.apiURL}/${id}`, faq).pipe(
      map(res => res.data as IFAQ)
    );
  }

  delete(id: string): Observable<IFAQRes> {
    return this._http.delete<IFAQRes>(`${this.apiURL}/${id}`);
  }
}
