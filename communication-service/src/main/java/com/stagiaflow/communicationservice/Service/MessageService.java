package com.stagiaflow.communicationservice.Service;


import com.stagiaflow.communicationservice.Model.Message;
import com.stagiaflow.communicationservice.Model.User;
import com.stagiaflow.communicationservice.Repository.MessageRepository;
import com.stagiaflow.communicationservice.Repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MessageService {

    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final MessageRepository messageRepository;

    public MessageService(UserRepository userRepository,MessageRepository messageRepository, NotificationService notificationService) {
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.messageRepository=messageRepository;
    }

    public void handleMessage(Message message) {
        // Optionnel : sauvegarder le message en base
         messageRepository.save(message);

        // Envoie d'une notification par email à tous les utilisateurs sauf l'expéditeur
        List<User> allUsers = userRepository.findAll();
        for (User user : allUsers) {
            if (!user.getEmail().equalsIgnoreCase(message.getSenderEmail())) {
                notificationService.sendNotificationEmail(
                        user.getEmail(),
                        message.getSenderEmail(),
                        message.getContent()
                );
            }
        }
    }
}
