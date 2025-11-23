import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Loginmodel } from '../models/loginmodel';
import { AuthResponse } from '../models/auth-response';
import { Observable, tap } from 'rxjs';


@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:8091/gateway-service/api/authentication-service';
  private storageKey = 'jwt_token';

  constructor(private http: HttpClient) {}

  login(payload: Loginmodel): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.apiUrl, payload).pipe(
      tap((res) =>{
        const token = res?.token ?? res?.accessToken;
        if(token){
          console.log("TOKEN GUARDADO:", token);
          localStorage.setItem(this.storageKey, token);
        }
      })
    );
  }

  logout() {
    localStorage.removeItem(this.storageKey);
  }

  getToken() {
    return localStorage.getItem(this.storageKey);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}
