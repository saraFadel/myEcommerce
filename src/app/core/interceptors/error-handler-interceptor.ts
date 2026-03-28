import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const errorHandlerInterceptor: HttpInterceptorFn = (req, next) => {
  
  const _router = inject(Router);

  return next(req).pipe(catchError((error) => {
    if(error.status === '401'){
      _router.navigate(['/login']);
    }
    else if(error.status === '403'){
      _router.navigate(['/unAuthorized']);
    }
    else if(error.status === '404'){
      _router.navigate(['/notFound']);
    }
    else{
      alert('Something went wrong, Please try again later')
    }

    return throwError(() => error);
  }))
};
