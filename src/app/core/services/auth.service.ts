import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { enviornment } from '../../../enviornments/enviornments';
import { ILoginData, ILoginRes, ITokenData } from '../models/auth.model';
import { jwtDecode } from 'jwt-decode';
import { BehaviorSubject, catchError, tap, throwError } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private _http:HttpClient, private _router:Router){
    this.authInit();
  }

  apiURL = enviornment.apiURL + 'auth';
  private authData = new BehaviorSubject<ITokenData | null> (null);
  public userData$ = this.authData.asObservable();


  isLoggedIn(){
    const token = this.getToken();
    if(token){
      const decoded = this.decodeToken(token);
      if(this.isValidTokenExpiry(decoded.exp))
        return true;
      }
    return false;
  }

  private isValidTokenExpiry(exp: number){
    const expDate = exp * 1000;
    return Date.now() < expDate
  }

  authInit(){
    const token = this.getToken();
    if(token){
      const decoded = this.decodeToken(token);
      if(this.isValidTokenExpiry(decoded.exp))
        this.authData.next(decoded);
      else
        this.logout();
    }
  }

  isLoggedInWithRole(role: string){
    const token  = this.getToken();
    if(token){
      const decode = this.decodeToken(token);
      if(this.isValidTokenExpiry(decode.exp) && role == decode.role)
        return true
    }
    return false;
  }

  login(data:ILoginData){
    return this._http.post<ILoginRes>(this.apiURL+ '/login', data).pipe(tap( res => {
      this.storeToken(res.data);
      const decoded = this.decodeToken(res.data);
      console.log(decoded)

      this.authData.next(decoded);
    }),
    catchError((err: HttpErrorResponse) => {

      const errorMessage = err.error?.message || 'An unknown error occurred';
      return throwError(() => errorMessage); 
    })
  );
  }

  logout(){
    this.removeToken(); 
    this.authData.next(null);
    //TODO: Handle it more user friendly when use gaurds
    this._router.navigate(['/login']);
  }

  decodeToken(token:string){
    return jwtDecode<ITokenData>(token);
  }
  
  private tokenKey = 'token';

  private storeToken(token: string){
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(){
    return localStorage.getItem(this.tokenKey);
  }

  private removeToken(){
    localStorage.removeItem(this.tokenKey);
  }

}
