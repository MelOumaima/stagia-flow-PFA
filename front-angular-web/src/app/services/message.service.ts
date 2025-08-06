import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatMessage {
  senderEmail: string;
  content: string;
  type: string;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private baseUrl = 'http://localhost:8081/api/messages';

  constructor(private http: HttpClient) {}

  getMessageHistory(): Observable<ChatMessage[]> {
    return this.http.get<ChatMessage[]>(`${this.baseUrl}/history`);
  }

sendMessageToBackend(senderEmail: string, content: string, type: string = 'CHAT') {
  const message = { senderEmail, content, type };
  return this.http.post(`${this.baseUrl}/send`, message);
}

}
