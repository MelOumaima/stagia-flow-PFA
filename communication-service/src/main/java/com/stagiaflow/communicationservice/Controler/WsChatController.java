package com.stagiaflow.communicationservice.Controler;

import com.stagiaflow.communicationservice.Config.ConnectedUsersListMessage;
import com.stagiaflow.communicationservice.Config.ConnectedUsersManager;
import com.stagiaflow.communicationservice.Model.Message;
import com.stagiaflow.communicationservice.Model.User;
import com.stagiaflow.communicationservice.Repository.MessageRepository;
import com.stagiaflow.communicationservice.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.time.LocalDateTime;

@Controller
public class WsChatController {

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ConnectedUsersManager connectedUsersManager;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @MessageMapping("chat.sendMessage")
    @SendTo("/topic/public")
    public Message sendMessage(@Payload Message msg) {
        String email = msg.getSenderEmail();

        if (email != null && !email.isEmpty()) {
            User user = userRepository.findByEmail(email);
            if (user != null) {
                msg.setSender(user);
            } else {
                msg.setSender(null);
            }
        } else {
            msg.setSender(null);
        }

        // Supprimer l'email pour ne pas l'envoyer côté client
        msg.setSenderEmail(null);

        System.out.println("Message reçu de " +
                (msg.getSender() != null ? msg.getSender().getEmail() : "inconnu")
                + ": " + msg.getContent());

        return msg;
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
                message.setContent(user.getFirstName() +user.getLastName()  + " a rejoint le chat");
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
