package com.stagiaflow.communicationservice.Controler;

import com.stagiaflow.communicationservice.Model.Message;
import com.stagiaflow.communicationservice.Model.User;
import com.stagiaflow.communicationservice.Repository.MessageRepository;
import com.stagiaflow.communicationservice.Repository.UserRepository;
import com.stagiaflow.communicationservice.Service.MessageService;
import com.stagiaflow.communicationservice.Service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = "http://localhost:4200")
public class MessageRestController {

    @Autowired
    private MessageRepository messageRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private NotificationService notificationService;
    @Autowired
    private MessageService messageservice;


    @GetMapping("/history")
    public ResponseEntity<List<Message>> getMessageHistory() {
        // Récupérer tous les messages triés par timestamp
        List<Message> messages = messageRepository.findAllByOrderByTimestampAsc();

        // Retourner la liste des messages directement
        return ResponseEntity.ok(messages);
    }



    @PostMapping("/send")
    public ResponseEntity<Map<String, String>> sendMessage(@RequestBody Message message) {
        Map<String, String> response = new HashMap<>();

        // Vérification de l'email de l'expéditeur
        if (message.getSenderEmail() == null ) {
            response.put("status", "error");
            response.put("message", "L'email de l'expéditeur est manquant");
            return ResponseEntity.badRequest().body(response);
        }

        // Recherche de l'utilisateur
        User user = userRepository.findByEmail(message.getSenderEmail());
        if (user == null) {
            response.put("status", "error");
            response.put("message", "Utilisateur introuvable");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }

        // Association de l'utilisateur et traitement du message
        message.setTimestamp(LocalDateTime.now());
        message.setType(message.getType() != null ? message.getType() : WsChatMessageType.CHAT);
        message.setSender(user);
        messageservice.handleMessage(message);

        response.put("status", "ok");
        response.put("message", "Message traité et notifications envoyées");
        return ResponseEntity.ok(response);
    }




}

