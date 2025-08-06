import { Component, OnInit } from '@angular/core';
import { UserService, User } from '../services/user.service';
import { MessageService, ChatMessage } from '../services/message.service';
import { AuthService } from '../services/auth.service';
import { WebsocketService } from '../services/websocket.service';

@Component({
  selector: 'app-discussion',
  templateUrl: './discussion.component.html',
  styleUrls: ['./discussion.component.css']
})
export class DiscussionComponent implements OnInit {
  contacts: User[] = [];
  activeContact!: User;
  messages: ChatMessage[] = [];
  newMessage: string = '';
  searchTerm: string = '';

  currentUser!: User | null;

  constructor(
    private userService: UserService,
    private messageService: MessageService,
    private authService: AuthService,
    private websocketService: WebsocketService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();

    if (this.currentUser) {
      this.websocketService.connect(this.currentUser.email);
    }

    this.userService.getAllUsers().subscribe(users => {
      this.contacts = users;
      if (!this.activeContact && users.length > 0) {
        this.activeContact = users[0];
      }
    });

    this.loadMessages();

    this.websocketService.messages$.subscribe(newMessage => {
      if (newMessage) {
        this.messages.push(newMessage);
      }
    });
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
    return `https://api.dicebear.com/7.x/initials/svg?seed=${email}`;
  }

  loadMessages(): void {
    this.messageService.getMessageHistory().subscribe(history => {
      this.messages = history;
    });
  }

  sendMessage(): void {
    const trimmedContent = this.newMessage.trim();

    if (!trimmedContent || !this.currentUser) {
      alert("Veuillez vous connecter ou entrer un message");
      return;
    }

    const chatMessage: ChatMessage = {
      senderEmail: this.currentUser.email,
      content: trimmedContent,
      type: 'CHAT',
      timestamp: new Date().toISOString() // prérempli localement
    };

    // ✅ 1. Affichage immédiat dans la conversation
    this.messages.push(chatMessage);

    // ✅ 2. Vider le champ
    this.newMessage = '';

    // ✅ 3. Envoi WebSocket
    this.websocketService.sendMessage(this.currentUser.email, trimmedContent);

    // ✅ 4. Envoi HTTP pour enregistrement
    this.messageService.sendMessageToBackend(this.currentUser.email, trimmedContent).subscribe({
      next: () => {
        console.log('Message enregistré en base');
      },
      error: (err) => {
        console.error('Erreur lors de l’enregistrement du message :', err);
      }
    });
  }

  selectContact(contact: User): void {
    this.activeContact = contact;
  }

  getUserName(senderEmail: string): string {
    const user = this.contacts.find(u => u.email === senderEmail);
    return user ? user.name : senderEmail;
  }

  getAvatarFromSender(senderEmail: string): string {
    return this.getAvatarUrl(senderEmail);
  }
}




