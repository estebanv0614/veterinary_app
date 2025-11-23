import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth-service';

/// pueba
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    console.log("Intentando acceder a:", state.url);
    console.log("TOKEN ACTUAL:", this.auth.getToken());
    if (this.auth.isAuthenticated()) {
      return true;
    }
    console.warn("No autenticado. Redirigiendo a login...");
    /* return this.router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url }}); */
    return this.router.createUrlTree(['/login'], {queryParams: { returnUrl: state.url !== '/' ? state.url : '/dashboard' }});
  }
}
