import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface LoginResponse {
  token: string;
  name: string;
  email: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = (window.location.hostname === 'localhost') ? 'http://localhost:5062/api' : '/api';
  private currentUser = new BehaviorSubject<LoginResponse | null>(this.getStoredUser());

  user$ = this.currentUser.asObservable();

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/login`, { email, password }).pipe(
      tap(res => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res));
        this.currentUser.next(res);
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isSuperAdmin(): boolean {
    const user = this.currentUser.value;
    return user?.role === 'SuperAdmin';
  }

  private getStoredUser(): LoginResponse | null {
    const data = localStorage.getItem('user');
    return data ? JSON.parse(data) : null;
  }

  // Admin management (SuperAdmin only)
  getAdmins(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/auth/admins`);
  }

  createAdmin(data: { firstName: string; lastName: string; email: string; phone: string; password: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/admin`, data);
  }

  toggleAdmin(id: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/auth/admin/${id}/toggle`, {});
  }

  getAdminOverview(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/auth/overview`);
  }
}
