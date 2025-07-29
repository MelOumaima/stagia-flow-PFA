package com.stagiaflow.communicationservice.Controler;

import com.stagiaflow.communicationservice.Model.Message;
import com.stagiaflow.communicationservice.Model.User;
import com.stagiaflow.communicationservice.Repository.MessageRepository;
import com.stagiaflow.communicationservice.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

import java.time.LocalDateTime;

@Controller
public class WsChatController {

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UserRepository userRepository;

    @MessageMapping("chat.sendMessage")
    @SendTo("/topic/public")
    public Message sendMessage(@Payload Message msg) {
        String email = msg.getSenderEmail();

        if (email == null || email.isEmpty()) {
            throw new IllegalArgumentException("Email de l'expéditeur manquant");
        }

        User user = userRepository.findByEmail(email);
        if (user == null) {
            throw new IllegalArgumentException("Utilisateur non trouvé pour l'email : " + email);
        }

        Message newMessage = new Message();
        newMessage.setContent(msg.getContent());
        newMessage.setTimestamp(LocalDateTime.now());
        newMessage.setType(msg.getType());
        newMessage.setSender(user);

        messageRepository.save(newMessage);

        // Remplissage du champ senderEmail pour le JSON
        newMessage.setSenderEmail(user.getEmail()); // ou user.getUsername() selon ce que tu veux afficher

        return newMessage;
    }

    @MessageMapping("chat.addUser")
    @SendTo("/topic/chat")
    public Message addUser(@Payload Message msg, SimpMessageHeaderAccessor headerAccessor) {
        String email = msg.getSenderEmail();

        if (email == null || email.isEmpty()) {
            throw new IllegalArgumentException("Email de l'utilisateur requis pour rejoindre le chat");
        }

        headerAccessor.getSessionAttributes().put("username", email);

        System.out.println("User joined: " + email);

        return msg;
    }
}
