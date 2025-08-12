package com.stagiaflow.projectservice.controller;

import com.stagiaflow.projectservice.entities.LoginRequest;
import com.stagiaflow.projectservice.entities.User;
import com.stagiaflow.projectservice.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    // Tous les stagiaires
    @GetMapping("/stagiaires")
    public List<User> getAllStagiaires() {
        return userService.getAllStagiaires();
    }

    // Tous les encadrants
    @GetMapping("/encadrants")
    public List<User> getAllEncadrants() {
        return userService.getAllEncadrants();
    }

    // Rechercher utilisateur (par nom ou email)
    @GetMapping("/search")
    public List<User> searchUsers(@RequestParam(name = "keyword") String keyword) {
        return userService.searchUsers(keyword);
    }

    // Détail utilisateur par ID
    @GetMapping("/{id}")
    public User getUserById(@PathVariable(name = "id") Long id) {
        return userService.getUserById(id);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        User user = userService.findByEmail(request.getEmail());

        if (user == null || !user.getPassword().equals(request.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Identifiants incorrects");
        }

        // Cache le mot de passe avant de renvoyer l'objet
        user.setPassword(null);

        return ResponseEntity.ok(user);
    }






}
