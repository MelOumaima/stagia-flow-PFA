import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { User } from './auth.service';

export interface ChatMessage {
  id?: number;
  content: string;
  timestamp: string;
  type: string;
  sender: User;
}

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private baseUrl = 'http://localhost:8081/api/messages';

  constructor(private http: HttpClient) {}

  getMessageHistory(): Observable<ChatMessage[]> {
    return this.http.get<ChatMessage[]>(`${this.baseUrl}/history`).pipe(
      catchError(err => {
        console.error('Erreur lors de la récupération de l’historique des messages:', err);
        throw err; // Relancer l'erreur pour la gérer dans le composant
      })
    );
  }

  sendMessageToBackend(senderEmail: string, content: string, type: string = 'CHAT') {
    const message = { senderEmail, content, type };
    return this.http.post(`${this.baseUrl}/send`, message).pipe(
      catchError(err => {
        console.error('Erreur lors de l’envoi du message:', err);
        throw err; // Relancer l'erreur pour la gérer dans le composant
      })
    );
  }
}

