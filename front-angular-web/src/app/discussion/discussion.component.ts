import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { UserService, User } from '../services/user.service';
import { MessageService, ChatMessage } from '../services/message.service';
import { AuthService } from '../services/auth.service';
import { WebsocketService } from '../services/websocket.service';

@Component({
  selector: 'app-discussion',
  templateUrl: './discussion.component.html',
  styleUrls: ['./discussion.component.css']
})
export class DiscussionComponent implements OnInit, OnDestroy {
  contacts: User[] = [];
  activeContact: User | null = null;
  messages: ChatMessage[] = [];
  newMessage: string = '';
  searchTerm: string = '';
  currentUser!: User | null;
  connectedUsersEmails: Set<string> = new Set();

  constructor(
    private userService: UserService,
    private messageService: MessageService,
    private authService: AuthService,
    private websocketService: WebsocketService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();

    if (this.currentUser) {
      this.websocketService.connect(this.currentUser.email);
    } else {
      console.warn('Aucun utilisateur connecté, WebSocket non connecté.');
    }

    this.userService.getAllUsers().subscribe(users => {
      this.contacts = users;
      if (!this.activeContact && users.length > 0) {
        this.activeContact = users[0];
      }
      this.cdRef.detectChanges();
    });

    this.loadMessages();

    this.websocketService.messages$.subscribe(rawMessage => {
      if (!rawMessage) return;
      console.log('Message reçu via WebSocket:', rawMessage);

      // Mise à jour complète ou incrémentale des utilisateurs connectés
      if (rawMessage.type === 'CONNECTED_USERS_LIST' && rawMessage.users) {
        this.connectedUsersEmails = new Set(
          rawMessage.users.map((email: string) => email.toLowerCase())
        );
      } else if (rawMessage.type === 'JOIN') {
        if (rawMessage.sender && rawMessage.sender.email) {
          this.connectedUsersEmails.add(rawMessage.sender.email.toLowerCase());

          // Ajouter message système JOIN dans discussion
          this.messages.push({
            content: `${rawMessage.sender.name} a rejoint la discussion`,
            sender: {
              name: 'Système',
              email: '',
              password: '',
              role: 'USER' // rôle compatible
            },
            timestamp: rawMessage.timestamp || new Date().toISOString(),
            type: 'JOIN'
          });
        }
      } else if (rawMessage.type === 'LEAVE') {
        if (rawMessage.sender && rawMessage.sender.email) {
          this.connectedUsersEmails.delete(rawMessage.sender.email.toLowerCase());

          // Ajouter message système LEAVE dans discussion
          this.messages.push({
            content: `${rawMessage.sender.name} a quitté la discussion`,
            sender: {
              name: 'Système',
              email: '',
              password: '',
              role: 'USER' // rôle compatible
            },
            timestamp: rawMessage.timestamp || new Date().toISOString(),
            type: 'LEAVE'
          });
        }
      }

      // Traitement des messages CHAT
      if (rawMessage.type === 'CHAT') {
        const sender = rawMessage.sender;
        const senderEmail = sender?.email || '';

        const user: User = this.contacts.find(
          u => u.email.toLowerCase() === senderEmail.toLowerCase()
        ) || {
          name: sender?.name || 'Utilisateur inconnu',
          email: senderEmail || 'inconnu@example.com',
          password: '',
          role: 'USER'
        };

        const chatMessage: ChatMessage = {
          content: rawMessage.content,
          sender: user,
          timestamp: rawMessage.timestamp || new Date().toISOString(),
          type: rawMessage.type
        };

        this.messages.push(chatMessage);
      }

      this.cdRef.detectChanges();
    });
  }

  ngOnDestroy(): void {
    this.websocketService.disconnect();
  }

  loadMessages(): void {
    this.messageService.getMessageHistory().subscribe(history => {
      this.messages = history;
      this.cdRef.detectChanges();
    });
  }

  sendMessage(): void {
    const trimmedContent = this.newMessage.trim();
    const senderEmail = this.currentUser?.email;

    if (!trimmedContent || !senderEmail || !this.currentUser) {
      alert("Veuillez vous connecter ou entrer un message");
      return;
    }

    this.websocketService.sendMessage(senderEmail, trimmedContent, 'CHAT');

    this.newMessage = '';
  }

  selectContact(contact: User): void {
    this.activeContact = contact;
  }

  get filteredContacts(): User[] {
    if (!this.searchTerm) {
      return this.contacts;
    }
    const term = this.searchTerm.toLowerCase();
    return this.contacts.filter(c =>
      c.name.toLowerCase().includes(term) || c.email.toLowerCase().includes(term)
    );
  }

  getAvatarUrl(email: string): string {
    if (!email) {
      return 'assets/avatars/unknown.png';
    }
    return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(email)}`;
  }
}
