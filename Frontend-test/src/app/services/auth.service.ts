// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  public isAuthenticated: boolean = false;
  public username: string = '';
  public roles: string[] = [];

  private apiUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((res: any) => {
        this.username = res.username;
        this.roles = res.roles;
        this.isAuthenticated = true;
        localStorage.setItem('user', JSON.stringify(res));
      })
    );
  }

  logout() {
    this.isAuthenticated = false;
    this.username = '';
    this.roles = [];
    localStorage.removeItem('user');
    this.router.navigateByUrl('');
  }

  getCurrentUserId(): number | null {
    const user = localStorage.getItem('user');
    if (user) {
      const parsedUser = JSON.parse(user);
      return parsedUser.id;
    }
    return null;
  }

}
