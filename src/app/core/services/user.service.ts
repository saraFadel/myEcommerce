import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { enviornment } from '../../../enviornments/enviornments';
import { IUserData, IUserRes, IUserListRes } from '../models/user.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiURL = enviornment.apiURL + 'user';

  constructor(private _http: HttpClient) {}

  register(userData: Partial<IUserData>): Observable<IUserRes> {
    return this._http.post<IUserRes>(this.apiURL, userData);
  }

  
  getProfile(id: string): Observable<IUserRes> {
    return this._http.get<IUserRes>(`${this.apiURL}/${id}`);
  }

  updateProfile(id: string, data: Partial<IUserData>): Observable<IUserRes> {
    return this._http.patch<IUserRes>(`${this.apiURL}/${id}`, data);
  }

 
  getAllUsers(): Observable<IUserListRes> {
    return this._http.get<IUserListRes>(this.apiURL);
  }

  softDeleteUser(id: string): Observable<IUserRes> {
    return this._http.delete<IUserRes>(`${this.apiURL}/${id}`);
  }

  adminUpdateUser(id: string, data: Partial<IUserData>): Observable<IUserRes> {
    return this._http.patch<IUserRes>(`${this.apiURL}/${id}`, data);
  }
}

