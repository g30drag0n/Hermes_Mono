import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';

interface LoginResponse {
  token: string;
  username: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly TOKEN_KEY  = 'sc_token';
  private readonly STORE_KEY  = 'sc_store_id';
  private readonly USER_KEY   = 'sc_username';

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string, password: string, storeId: string) {
    return this.http.post<LoginResponse>('/api/auth/login', { username, password }).pipe(
      tap(res => {
        localStorage.setItem(this.TOKEN_KEY, res.token);
        localStorage.setItem(this.USER_KEY,  res.username);
        localStorage.setItem(this.STORE_KEY, storeId);
      })
    );
  }

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.STORE_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.router.navigate(['/login']);
  }

  getToken():   string | null { return localStorage.getItem(this.TOKEN_KEY); }
  getUsername():string | null { return localStorage.getItem(this.USER_KEY); }

  getStoreId(): string {
    return localStorage.getItem(this.STORE_KEY) ?? '';
  }

  setStoreId(id: string) {
    localStorage.setItem(this.STORE_KEY, id);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
