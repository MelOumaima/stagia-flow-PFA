import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { WebsocketService } from './services/websocket.service';
import { UserService } from './services/user.service';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { MessageService, ChatMessage } from './services/message.service';

import { switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';



@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, FormsModule, HttpClientModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']  // <-- ici
})

export class AppComponent implements OnInit {

  title = 'frontend';
  username: string = '';
  message: string = '';
  isConnected = false;
  connectingMessage = 'Connecting...';

   messages: ChatMessage[] = [];

  constructor(
    private websocketService: WebsocketService,
    private userService: UserService,
    private messageService: MessageService
  ) {
    console.log('AppComponent constructor called');
  }

  ngOnInit(): void {
    console.log('AppComponent ngOnInit called');

this.websocketService.messages$.subscribe(message => {
  if (message) {
    let senderStr = 'unknown';

    // Pour tous les types de message, on extrait une chaîne à afficher
    if (message.type === 'CHAT') {
      senderStr = typeof message.senderEmail === 'string'
        ? message.senderEmail
        : (message.senderEmail?.email || 'unknown');
    } else if (message.type === 'JOIN' || message.type === 'LEAVE') {
      // Ici, sender peut être un objet (User) ou une chaîne
      if (typeof message.sender === 'string') {
        senderStr = message.sender;
      } else if (typeof message.sender === 'object' && message.sender !== null) {
        // Si c’est un objet User, on affiche l’email ou un champ pertinent
        senderStr = message.sender.email || message.sender.username || 'unknown';
      } else if (typeof message.senderEmail === 'string') {
        senderStr = message.senderEmail;
      }
    } else {
      senderStr = 'unknown';
    }

    message.sender = senderStr;

    this.messages.push(message);
  }
});


    this.websocketService.connectionStatus$.subscribe(connected => {
      this.isConnected = connected;
      if (connected) {
        this.connectingMessage = '';
        console.log('WebSocket connection established');
      }
    });
  }

connect() {
  if (!this.username.trim()) {
    alert('Veuillez entrer un nom d’utilisateur.');
    return;
  }

  this.userService.checkUsernameExists(this.username).pipe(
    switchMap((exists: boolean) => {
      if (!exists) {
        alert("Ce nom d'utilisateur n'existe pas. Accès refusé.");
        return of(null); // on retourne un observable vide pour stopper la chaîne
      }
      // Utilisateur validé, récupérer l'historique
      return this.messageService.getMessageHistory();
    }),
    catchError(err => {
      console.error('Erreur lors de la connexion :', err);
      alert("Erreur serveur. Veuillez réessayer plus tard.");
      return of(null);
    })
  ).subscribe((history: any[] | null) => {
    if (history) {
      this.messages = history.map(msg => ({
        content: msg.content,
        sender: msg.sender,  // bien une chaîne
        timestamp: msg.timestamp,
        type: msg.type
      }));

      console.log('Historique chargé :', this.messages);

      this.websocketService.connect(this.username);
      this.isConnected = true;
    }
  });
  }


  sendMessage() {
    if (this.message) {
      this.websocketService.sendMessage(this.username, this.message);
      this.message = '';
    }
  }

getAvatarColor(sender: string | undefined): string {
  if (!sender) {
    return '#000000'; // couleur par défaut si sender manquant
  }
  const colors = ['#2196F3', '#32c787', '#00BCD4', '#ff5652', '#ffc107', '#ff85af', '#FF9800', '#39bbb0'];
  let hash = 0;
  for (let i = 0; i < sender.length; i++) {
    hash = 31 * hash + sender.charCodeAt(i);
  }
  return colors[Math.abs(hash % colors.length)];
}



}


