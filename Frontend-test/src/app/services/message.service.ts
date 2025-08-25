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
  receiver?: User; // ✅ devient optionnel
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

sendMessageToBackend(senderEmail: string, content: string, type: string = 'CHAT', receiverEmail?: string) {
  const message: any = { senderEmail, content, type };
  if (receiverEmail) {
    message.receiverEmail = receiverEmail;
  }
  return this.http.post(`${this.baseUrl}/send`, message);
}


 getPrivateHistory(senderEmail: string, receiverEmail: string): Observable<ChatMessage[]> {
  return this.http.get<ChatMessage[]>(
    `${this.baseUrl}/private?senderEmail=${encodeURIComponent(senderEmail)}&receiverEmail=${encodeURIComponent(receiverEmail)}`
  );
}

}

