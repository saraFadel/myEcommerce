import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const userCanMatchGuardGuard: CanMatchFn = (route, segments) => {
  const _authService = inject(AuthService);
  const _router = inject(Router);
  const guardedRoutes = ['/account', '/order'];
  const currentRoute = _router.url;
  if(_authService.isLoggedIn()){
      return true;
  }else{
    if(guardedRoutes.includes(currentRoute))
      return _router.navigate(['/login']);
    return false;
  }

};
