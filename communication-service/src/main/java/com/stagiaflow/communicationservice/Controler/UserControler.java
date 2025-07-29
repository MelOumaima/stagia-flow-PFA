package com.stagiaflow.communicationservice.Controler;

import com.stagiaflow.communicationservice.Model.User;
import com.stagiaflow.communicationservice.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*") // Pour permettre les appels depuis le frontend
public class UserControler {

    @Autowired
    private UserRepository userRepository;

    // 🔹 Obtenir tous les utilisateurs
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // 🔹 Obtenir un utilisateur par ID
    @GetMapping("/{id}")
    public Optional<User> getUserById(@PathVariable Long id) {
        return userRepository.findById(id);
    }
    // 🔹 Ajouter un nouvel utilisateur
    @PostMapping
    public User createUser(@RequestBody User user) {
        return userRepository.save(user);
    }



    @GetMapping("/exists/{email}")
    public ResponseEntity<Boolean> checkUser(@PathVariable("email") String email) {
        boolean exists = userRepository.existsByEmail(email);
        return ResponseEntity.ok(exists);
    }





}