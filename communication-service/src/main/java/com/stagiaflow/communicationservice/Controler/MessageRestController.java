package com.stagiaflow.communicationservice.Controler;

import com.stagiaflow.communicationservice.Model.ChatMessageDTO;
import com.stagiaflow.communicationservice.Model.Message;
import com.stagiaflow.communicationservice.Model.User;
import com.stagiaflow.communicationservice.Repository.MessageRepository;
import com.stagiaflow.communicationservice.Repository.UserRepository;
import com.stagiaflow.communicationservice.Service.MessageService;
import com.stagiaflow.communicationservice.Service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.datetime.standard.DateTimeFormatterFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.web.bind.annotation.*;

import org.springframework.mail.javamail.JavaMailSender;

import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;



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
    public ResponseEntity<List<ChatMessageDTO>> getMessageHistory() {
        List<Message> messages = messageRepository.findAllByOrderByTimestampAsc();

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        List<ChatMessageDTO> dtoList = messages.stream().map(msg -> {
            ChatMessageDTO dto = new ChatMessageDTO();
            dto.setSender(msg.getSender().getName());
            dto.setContent(msg.getContent());
            dto.setType(msg.getType().name());
            dto.setTimestamp(msg.getTimestamp().format(formatter));
            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(dtoList);
    }


    @PostMapping("/send")
    public ResponseEntity<Map<String, String>> sendMessage(@RequestBody Message message) {
        if (message.getSenderEmail() != null) {
            User user = userRepository.findByEmail(message.getSenderEmail());
            if (user != null) {
                message.setSender(user);
            }
        }

        messageservice.handleMessage(message);

        Map<String, String> response = new HashMap<>();
        response.put("status", "ok");
        response.put("message", "Message traité et notifications envoyées");
        return ResponseEntity.ok(response);
    }



}

