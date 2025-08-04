import { Component, OnInit } from '@angular/core';
import { WebsocketService } from '../services/websocket.service';
import { UserService } from '../services/user.service';
import { MessageService, ChatMessage } from '../services/message.service';
import { switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit {
  username: string = '';
  message: string = '';
  isConnected = false;
  connectingMessage = 'Connecting...';
  messages: ChatMessage[] = [];

  constructor(
    private websocketService: WebsocketService,
    private userService: UserService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.websocketService.messages$.subscribe(message => {
      if (message) {
        const senderStr =
          message.type === 'CHAT'
            ? message.senderEmail || message.sender
            : typeof message.sender === 'string'
            ? message.sender
            : message.sender?.username || 'Unknown';

        message.sender = senderStr;
        this.messages.push(message);
      }
    });

    this.websocketService.connectionStatus$.subscribe(connected => {
      this.isConnected = connected;
      if (connected) this.connectingMessage = '';
    });
  }

  connect() {
    if (!this.username.trim()) {
      alert('Veuillez entrer un nom d’utilisateur.');
      return;
    }

    this.userService.checkUsernameExists(this.username).pipe(
      switchMap(exists => {
        if (!exists) {
          alert("Ce nom d'utilisateur n'existe pas.");
          return of(null);
        }
        return this.messageService.getMessageHistory();
      }),
      catchError(() => {
        alert("Erreur serveur.");
        return of(null);
      })
    ).subscribe(history => {
      if (history) {
        this.messages = history.map(msg => ({
          content: msg.content,
          sender: msg.sender,
          timestamp: msg.timestamp,
          type: msg.type
        }));
        this.websocketService.connect(this.username);
      }
    });
  }

  sendMessage() {
    if (this.message.trim()) {
      this.websocketService.sendMessage(this.username, this.message);
      this.message = '';
    }
  }

  getAvatarUrl(sender: string): string {
    return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(sender)}&backgroundColor=ffdfbf`;
  }
}
