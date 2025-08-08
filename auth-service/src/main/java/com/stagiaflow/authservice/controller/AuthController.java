package com.stagiaflow.authservice.controller;

import com.stagiaflow.authservice.dto.LoginRequest;
import com.stagiaflow.authservice.dto.RegisterRequest;
import com.stagiaflow.authservice.entity.Utilisateur;
import com.stagiaflow.authservice.entity.Role;
import com.stagiaflow.authservice.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.stagiaflow.authservice.service.EmailService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private EmailService emailService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        Utilisateur savedUser = authService.temporarySave(request); // enregistrer en mémoire ou créer l’objet
        if (savedUser.getRole() == Role.STAGIAIRE) {
            emailService.sendValidationEmailToAdmin(savedUser);
            return ResponseEntity.ok("Votre inscription est en attente de validation par l'administrateur.");
        }
        return ResponseEntity.badRequest().body("Seuls les stagiaires passent par validation admin.");
    }


    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            String message = authService.login(loginRequest.getEmail(), loginRequest.getMot_de_passe());
            return ResponseEntity.ok(message);
        } catch (RuntimeException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }
    @PutMapping("/valider/{id}")
    public String validerUtilisateur(@PathVariable Long id) {
        authService.validerUtilisateur(id);
        return "Utilisateur validé.";
    }
}
