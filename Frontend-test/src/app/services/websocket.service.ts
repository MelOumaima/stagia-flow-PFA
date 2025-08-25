import { Injectable, OnDestroy } from '@angular/core';
import { Client } from '@stomp/stompjs';
import { BehaviorSubject } from 'rxjs';
import SockJS from 'sockjs-client';
import { MessageService } from './message.service';

@Injectable({
  providedIn: 'root'
})
export class WebsocketService implements OnDestroy {
  private stompClient: Client | null = null;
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
        username: userEmail.toLowerCase()
      }
    });

    this.stompClient.onConnect = () => {
      console.log('✅ Connecté au serveur WebSocket');
      this.connectionSubject.next(true);

      // Souscription aux messages publics
      this.stompClient?.subscribe('/topic/public', (message: any) => {
        const msg = JSON.parse(message.body);
        console.log('🌍 Message public reçu :', msg);
        this.messageSubject.next(msg);
      });

      // Souscription aux messages privés
      this.stompClient?.subscribe('/user/queue/messages', (message: any) => {
        const msg = JSON.parse(message.body);
        console.log('📩 Message privé reçu :', msg);
        this.messageSubject.next(msg);
      });

// Liste des utilisateurs connectés (broadcast)
this.stompClient?.subscribe('/topic/connectedUsers', (message: any) => {
  const rawUsers = JSON.parse(message.body);
  const users = Array.isArray(rawUsers) ? rawUsers : [];
  console.log('👥 Liste broadcast users :', users);
  this.messageSubject.next({ type: 'CONNECTED_USERS_LIST', users });
});



      // Annonce de connexion (JOIN)
      this.stompClient?.publish({
        destination: '/app/chat.addUser',
        body: JSON.stringify({ senderEmail: userEmail, type: 'JOIN' })
      });
    };

    this.stompClient.onStompError = (frame: any) => {
      console.error('❌ Erreur STOMP :', frame.headers['message']);
      console.error('ℹ️ Détails :', frame.body);
    };

    this.stompClient.activate();
  }

  sendMessage(senderEmail: string, content: string, type: 'CHAT' | 'JOIN' | 'LEAVE') {
    if (!this.stompClient || !this.stompClient.connected) {
      console.error('WebSocket is not connected. Unable to send message.');
      return;
    }

    const chatMessage = { senderEmail, content, type };

    // Envoi via WebSocket
    this.stompClient.publish({
      destination: '/app/chat.sendMessage',
      body: JSON.stringify(chatMessage)
    });

    // Sauvegarde côté backend
    this.messageService.sendMessageToBackend(senderEmail, content, type).subscribe({
      next: () => console.log('Message sauvegardé & notification envoyée'),
      error: (err: any) => console.error('Erreur lors de l’envoi HTTP :', err)
    });
  }

  sendPrivateMessage(senderEmail: string, receiverEmail: string, content: string) {
    if (!this.stompClient || !this.stompClient.connected) {
      console.error('WebSocket is not connected. Unable to send private message.');
      return;
    }

    const chatMessage = {
      senderEmail,
      receiverEmail,
      content,
      type: 'PRIVATE_CHAT'
    };

    // Envoi via WebSocket
    this.stompClient.publish({
      destination: '/app/chat.sendMessage',
      body: JSON.stringify(chatMessage)
    });

    // Sauvegarde côté backend via REST
    this.messageService.sendMessageToBackend(senderEmail, content, 'PRIVATE_CHAT', receiverEmail)
      .subscribe({
        next: () => console.log('Message privé sauvegardé & notification envoyée'),
        error: (err) => console.error('Erreur HTTP :', err)
      });
  }

  disconnect() {
    if (this.stompClient) {
      this.stompClient.deactivate();
      this.connectionSubject.next(false);
      console.log('❌ Déconnecté du serveur WebSocket');
    }
  }

  ngOnDestroy() {
    this.disconnect();
  }
}
