import { Injectable } from '@angular/core';
import { Client, Message } from '@stomp/stompjs';
import { BehaviorSubject } from 'rxjs';
import SockJS from 'sockjs-client';

import { MessageService } from './message.service';

@Injectable({
  providedIn: 'root'
})
export class WebsocketService {
  stompClient: Client | null = null;

  private messageSubject = new BehaviorSubject<any>(null);
  public messages$ = this.messageSubject.asObservable();

  private connectionSubject = new BehaviorSubject<boolean>(false);
  public connectionStatus$ = this.connectionSubject.asObservable();

  constructor(private messageService: MessageService) {}

  connect(userEmail: string) {
    const socket = new SockJS('http://localhost:8081/ws');

    this.stompClient = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      debug: (str: string) => console.log(str),
      connectHeaders: {
        username: userEmail
      }
    });

    this.stompClient.onConnect = (frame: any) => {
      console.log('Connected to WebSocket server');
      this.connectionSubject.next(true);

      this.stompClient?.subscribe('/topic/public', (message: Message) => {
        this.messageSubject.next(JSON.parse(message.body));
      });

      // Ajouter l'utilisateur à la session WebSocket
      this.stompClient?.publish({
        destination: '/app/chat.addUser',
        body: JSON.stringify({ senderEmail: userEmail, type: 'JOIN' })
      });
    };

    this.stompClient.onStompError = (frame: any) => {
      console.error('Broker reported error: ' + frame.headers['message']);
      console.error('Additional details: ' + frame.body);
    };

    this.stompClient.activate();
  }

  // ✅ Méthode améliorée : envoi de l'objet complet
  sendMessage(senderEmail: string, content: string) {
    if (this.stompClient && this.stompClient.connected) {
      const chatMessage = {
        senderEmail: senderEmail,
        content: content,
        type: 'CHAT'
      };

      // Envoi via WebSocket (pour affichage en temps réel)
      this.stompClient.publish({
        destination: '/app/chat.sendMessage',
        body: JSON.stringify(chatMessage)
      });

      // Envoi via HTTP (sauvegarde en base de données + email)
      this.messageService.sendMessageToBackend(senderEmail, content, 'CHAT').subscribe({
        next: () => console.log('Message sauvegardé & notification envoyée'),
        error: (err: any) => console.error('Erreur lors de l’envoi HTTP :', err)
      });
    } else {
      console.error('WebSocket is not connected. Unable to send message.');
    }
  }

  disconnect() {
    if (this.stompClient) {
      this.stompClient.deactivate();
      this.connectionSubject.next(false);
    }
  }
}

