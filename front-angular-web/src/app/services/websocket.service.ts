import { Injectable, OnDestroy } from '@angular/core';
import { Client, Message } from '@stomp/stompjs';
import { BehaviorSubject } from 'rxjs';
import SockJS from 'sockjs-client';
import { MessageService } from './message.service';

@Injectable({
  providedIn: 'root'
})
export class WebsocketService implements OnDestroy {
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
      debug: (str: string) => console.log('[WS DEBUG]', str),
      connectHeaders: {
        username: userEmail
      }
    });

    this.stompClient.onConnect = (frame: any) => {
      console.log('Connected to WebSocket server');
      this.connectionSubject.next(true);

      // Souscription aux messages publics classiques
      this.stompClient?.subscribe('/topic/public', (message: Message) => {
        this.messageSubject.next(JSON.parse(message.body));
      });

      // Souscription à la liste complète des utilisateurs connectés (broadcast)
      this.stompClient?.subscribe('/topic/connectedUsers', (message: Message) => {
        const users: string[] = JSON.parse(message.body);
        this.messageSubject.next({ type: 'CONNECTED_USERS_LIST', users });
      });

      // Souscription à la liste complète des utilisateurs connectés privée pour ce user
      this.stompClient?.subscribe('/user/queue/connectedUsers', (message: Message) => {
        const users: string[] = JSON.parse(message.body);
        this.messageSubject.next({ type: 'CONNECTED_USERS_LIST', users });
      });

      // Annonce la connexion de l'utilisateur (JOIN)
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

  sendMessage(senderEmail: string, content: string, type: 'CHAT' | 'JOIN' | 'LEAVE') {
    if (this.stompClient && this.stompClient.connected) {
      const chatMessage = { senderEmail, content, type };
      this.stompClient.publish({
        destination: '/app/chat.sendMessage',
        body: JSON.stringify(chatMessage)
      });

      this.messageService.sendMessageToBackend(senderEmail, content, type).subscribe({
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

  ngOnDestroy() {
    this.disconnect(); // Déconnexion lors de la destruction du service
  }
}
