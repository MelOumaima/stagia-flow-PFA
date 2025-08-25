package com.stagiaflow.communicationservice.Controler;

import com.stagiaflow.communicationservice.Config.ConnectedUsersListMessage;
import com.stagiaflow.communicationservice.Config.ConnectedUsersManager;
import com.stagiaflow.communicationservice.Model.Message;
import com.stagiaflow.communicationservice.Model.User;
import com.stagiaflow.communicationservice.Repository.MessageRepository;
import com.stagiaflow.communicationservice.Repository.UserRepository;
import org.jboss.logging.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.time.LocalDateTime;

@Controller
@CrossOrigin(origins = "http://localhost:4200")
public class WsChatController {

    private static final Logger log = Logger.getLogger(WsChatController.class);

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ConnectedUsersManager connectedUsersManager;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @MessageMapping("chat.sendMessage")
    public void sendMessage(@Payload Message msg) {
        log.info("📩 Nouveau message reçu via WebSocket : " + msg);

        // Associer le sender
        if (msg.getSenderEmail() != null && !msg.getSenderEmail().isEmpty()) {
            User sender = userRepository.findByEmailIgnoreCase(msg.getSenderEmail());
            if (sender == null) {
                log.error("❌ Sender introuvable : " + msg.getSenderEmail());
                return;
            }
            msg.setSender(sender);
            log.info("✅ Sender trouvé : " + sender.getEmail());
        }

        msg.setTimestamp(LocalDateTime.now());

        if (msg.getType() == WsChatMessageType.PRIVATE_CHAT) {
            log.info("➡️ Message privé détecté : " + msg.getSenderEmail() + " → " + msg.getReceiverEmail());

            if (msg.getReceiverEmail() != null && !msg.getReceiverEmail().isEmpty()) {
                User receiver = userRepository.findByEmailIgnoreCase(msg.getReceiverEmail());
                if (receiver == null) {
                    log.error("❌ Receiver introuvable : " + msg.getReceiverEmail());
                    return;
                }
                msg.setReceiver(receiver);

                // Sauvegarde en DB

                log.info("💾 Message privé sauvegardé avec ID=" + msg.getId());

                // Envoi au receiver et au sender
                messagingTemplate.convertAndSendToUser(
                        receiver.getEmail().toLowerCase(),
                        "/queue/messages",
                        msg
                );
                messagingTemplate.convertAndSendToUser(
                        msg.getSender().getEmail().toLowerCase(),
                        "/queue/messages",
                        msg
                );
            }
        } else {
            // Message public
            log.info("🌍 Message public de " + msg.getSenderEmail());

            messagingTemplate.convertAndSend("/topic/public", msg);
        }
    }

    @MessageMapping("/chat.addUser")
    public void addUser(@Payload Message message,
                        SimpMessageHeaderAccessor headerAccessor) {

        String username = message.getSenderEmail();

        if (username != null && !username.isEmpty()) {
            User user = userRepository.findByEmail(username);
            if (user != null) {
                message.setSender(user);
                message.setType(WsChatMessageType.JOIN);
                message.setContent(user.getFirstName() + " " + user.getLastName() + " a rejoint le chat");
                message.setTimestamp(LocalDateTime.now());

                // Stocker le username dans la session WebSocket
                headerAccessor.getSessionAttributes().put("username", username);

                // Enregistrer l'utilisateur comme connecté
                connectedUsersManager.userConnected(username);

                // 1️⃣ Envoyer la liste complète au nouvel utilisateur
                messagingTemplate.convertAndSendToUser(
                        username.toLowerCase(),
                        "/queue/connectedUsers",
                        new ConnectedUsersListMessage(connectedUsersManager.getConnectedUsers())
                );

                // 2️⃣ Broadcast du JOIN à tout le monde
                messagingTemplate.convertAndSend("/topic/public", message);
            }
        }
    }
}
