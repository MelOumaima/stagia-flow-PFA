// admin.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private baseUrl = 'http://localhost:8080/api'; // adapté

  constructor(private http: HttpClient) {}

  // ✅ Tu dois d'abord implémenter cette méthode dans ton backend
  getStagiairesEnAttente(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/stagiaires/attente`);
  }

  validerStagiaire(id: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/auth/valider/${id}`, {});
  }

  refuserStagiaire(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/stagiaires/${id}`);
  }
}
