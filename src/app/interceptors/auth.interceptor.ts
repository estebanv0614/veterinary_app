import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth-service';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const AuthInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {

  const auth = inject(AuthService);
  const router = inject(Router);

  const token = auth.getToken();

  // Agregar token si existe
  const authReq = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  // Manejar errores
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (req.url.includes('/login')) {
        return throwError(() => error);
      }

      if (!token) {
        return throwError(() => error);
      }
      
      if (error.status === 401 || error.status === 403) {
        auth.logout();
        router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      }
      return throwError(() => error);
    })
  );
};


