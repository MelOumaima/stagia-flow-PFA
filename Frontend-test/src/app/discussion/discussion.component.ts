import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { UserService } from '../services/user.service';
import { MessageService, ChatMessage } from '../services/message.service';
import { AuthService, User } from '../services/auth.service';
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
  currentUser: User | null = null;
  connectedUsersEmails: Set<string> = new Set();

  constructor(
    private userService: UserService,
    private messageService: MessageService,
    private authService: AuthService,
    private websocketService: WebsocketService,
    private cdRef: ChangeDetectorRef
  ) {}

ngOnInit(): void {
  console.log("🟢 Initialisation du composant Discussion...");

  // 📌 Récupération de l'utilisateur connecté
  this.currentUser = this.authService.getUser();
  if (this.currentUser && this.currentUser.email) {
    console.log(`👤 Utilisateur connecté : ${this.currentUser.email}`);
    this.websocketService.connect(this.currentUser.email);
  } else {
    console.warn('⚠ Aucun utilisateur connecté, WebSocket non connecté.');
  }

  // 📌 Chargement des contacts
  this.userService.getAllUsers().subscribe(users => {
    console.log("📇 Liste des contacts reçue :", users);
    this.contacts = users;
    this.cdRef.detectChanges();
  });

  // 📌 Chargement de l’historique global (discussion publique par défaut)
  this.loadMessages();

  // 📌 Écoute des messages en temps réel
  this.websocketService.messages$.subscribe(rawMessage => {
    if (!rawMessage) return;
    console.log('📩 Message WebSocket reçu :', rawMessage);

    switch (rawMessage.type) {
      case 'CONNECTED_USERS_LIST':
        if (rawMessage.users) {
          console.log("👥 Liste des utilisateurs connectés :", rawMessage.users);
          this.connectedUsersEmails = new Set(
            rawMessage.users.map((email: string) => email.toLowerCase())
          );
        }
        break;

      case 'JOIN':
        if (rawMessage.sender?.email) {
          console.log(`➕ ${rawMessage.sender.email} a rejoint`);
          this.connectedUsersEmails.add(rawMessage.sender.email.toLowerCase());
          this.messages.push({
            content: `${this.getUserFullName(rawMessage.sender)} a rejoint la discussion`,
            sender: this.systemUser(),
            timestamp: rawMessage.timestamp || new Date().toISOString(),
            type: 'JOIN'
          });
        }
        break;

      case 'LEAVE':
        if (rawMessage.sender?.email) {
          console.log(`➖ ${rawMessage.sender.email} a quitté`);
          this.connectedUsersEmails.delete(rawMessage.sender.email.toLowerCase());
          this.messages.push({
            content: `${this.getUserFullName(rawMessage.sender)} a quitté la discussion`,
            sender: this.systemUser(),
            timestamp: rawMessage.timestamp || new Date().toISOString(),
            type: 'LEAVE'
          });
        }
        break;

      case 'CHAT':
        console.log(`💬 Message public de ${rawMessage.sender?.email} : ${rawMessage.content}`);
        this.messages.push(this.formatChatMessage(rawMessage));
        break;

case 'PRIVATE_CHAT':
  console.log(
    `🔒 Message privé reçu de ${rawMessage.sender?.email} → ${rawMessage.receiver?.email}`
  );

  const currentEmail = this.currentUser?.email?.toLowerCase();
  const activeEmail = this.activeContact?.email?.toLowerCase();
  const senderEmail = rawMessage.sender?.email?.toLowerCase();
  const receiverEmail = rawMessage.receiver?.email?.toLowerCase();

  console.log("📌 DEBUG PRIVATE", { currentEmail, activeEmail, senderEmail, receiverEmail });

  // ✅ Vérifie si le message concerne l’utilisateur courant
  if (senderEmail === currentEmail || receiverEmail === currentEmail) {
    const chatMsg = this.formatChatMessage(rawMessage, true);

    // ✅ Si la discussion active correspond → on affiche directement
    if (
      (senderEmail === currentEmail && receiverEmail === activeEmail) ||
      (senderEmail === activeEmail && receiverEmail === currentEmail)
    ) {
      this.messages.push(chatMsg);
      this.cdRef.detectChanges();
    }

    // 🚨 Bonus : tu pourrais stocker les messages privés ailleurs (par contact)
    // pour que même si la fenêtre n'est pas ouverte, ils soient récupérables.
  }
  break;

      default:
        console.warn("⚠ Type de message non géré :", rawMessage.type);
    }

    this.cdRef.detectChanges();
  });
}


  ngOnDestroy(): void {
    console.log("🛑 Déconnexion du WebSocket...");
    this.websocketService.disconnect();
  }

  // 📌 Récupère tout l'historique
// 📌 Récupère tout l'historique (public ou privé selon le cas)
loadMessages() {
  if (this.activeContact && this.currentUser?.email) {
    // ✅ Discussion privée
    this.messageService
      .getPrivateHistory(this.currentUser.email, this.activeContact.email)
      .subscribe((msgs: ChatMessage[]) => {
        this.messages = msgs; // reset les messages
        this.cdRef.detectChanges();
      });
  } else {
    // ✅ Discussion publique
    this.messageService
      .getMessageHistory()
      .subscribe((msgs: ChatMessage[]) => {
        this.messages = msgs; // reset aussi
        this.cdRef.detectChanges();
      });
  }
}

  // 📌 Envoie un message public ou privé
sendMessage(): void {
  const trimmedContent = this.newMessage.trim();
  if (!trimmedContent || !this.currentUser) return;

  if (this.activeContact) {
    // Mode privé
    this.websocketService.sendPrivateMessage(
      this.currentUser.email,
      this.activeContact.email,
      trimmedContent
    );

    // ✅ Ajout immédiat dans la discussion active
    const chatMsg: ChatMessage = {
      content: trimmedContent,
      sender: this.currentUser,
      receiver: this.activeContact,
      timestamp: new Date().toISOString(),
      type: 'PRIVATE_CHAT'
    };

    this.cdRef.detectChanges();

  } else {
    // Mode public
    this.websocketService.sendMessage(
      this.currentUser.email,
      trimmedContent,
      'CHAT'
    );

    // ✅ Ajout immédiat dans la discussion publique
    const chatMsg: ChatMessage = {
      content: trimmedContent,
      sender: this.currentUser,
      timestamp: new Date().toISOString(),
      type: 'CHAT'
    };
    this.cdRef.detectChanges();
  }

  this.newMessage = '';
}

  // 📌 Ouvre un chat privé et charge son historique
  openPrivateChat(contact: User): void {
    this.activeContact = contact;
    console.log(`📂 Ouverture chat privé avec ${contact.email}`);

    if (this.currentUser?.email && contact.email) {
      this.messageService.getPrivateHistory(this.currentUser.email, contact.email)
        .subscribe(history => {
          console.log(`📂 Historique privé avec ${contact.email} :`, history);
          this.messages = history;
          this.cdRef.detectChanges();
        });
    }
  }

  // 📌 Filtre les contacts
  get filteredContacts(): User[] {
    if (!this.searchTerm) return this.contacts;
    const term = this.searchTerm.toLowerCase();
    return this.contacts.filter(c =>
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term)
    );
  }

  // 📌 URL avatar
  getAvatarUrl(email: string): string {
    return email
      ? `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(email)}`
      : 'assets/avatars/unknown.png';
  }

  // 📌 Utilisateur "Système"
  private systemUser(): User {
    return {
      firstName: 'Système',
      lastName: '',
      email: '',
      role: 'USER',
      departement: ''
    };
  }

  // 📌 Nom complet
  private getUserFullName(user: Partial<User>): string {
    return `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Utilisateur inconnu';
  }

  // 📌 Vérifie si le message privé me concerne
  private isPrivateMessageRelevant(rawMessage: any): boolean {
    const senderEmail = rawMessage.sender?.email || '';
    const receiverEmail = rawMessage.receiver?.email || '';
    return [senderEmail, receiverEmail].includes(this.currentUser?.email || '');
  }

  // 📌 Formate un message reçu
  private formatChatMessage(rawMessage: any, isPrivate: boolean = false): ChatMessage {
    const senderEmail = rawMessage.sender?.email || '';
    const senderUser = this.contacts.find(u => u.email.toLowerCase() === senderEmail.toLowerCase()) || rawMessage.sender;

    return {
      content: rawMessage.content,
      sender: senderUser,
      receiver: isPrivate ? rawMessage.receiver : undefined,
      timestamp: rawMessage.timestamp || new Date().toISOString(),
      type: rawMessage.type
    };
  }
}
