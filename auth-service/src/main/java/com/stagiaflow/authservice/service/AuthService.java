package com.stagiaflow.authservice.service;

import com.stagiaflow.authservice.dto.RegisterRequest;
import com.stagiaflow.authservice.entity.Role;
import com.stagiaflow.authservice.entity.Utilisateur;
import com.stagiaflow.authservice.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AuthService {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    // Liste en mémoire pour stocker les stagiaires en attente
    private final Map<Long, Utilisateur> demandesEnAttente = new HashMap<>();
    private long idSequence = 1;

    public Utilisateur temporarySave(RegisterRequest request) {
        System.out.println("Tentative d'inscription : " + request.getEmail());

        if (utilisateurRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email déjà utilisé !");
        }

        // Créer l’utilisateur temporaire
        Utilisateur utilisateur = new Utilisateur();
        utilisateur.setNom(request.getNom());
        utilisateur.setPrenom(request.getPrenom());
        utilisateur.setEmail(request.getEmail());
        utilisateur.setMot_de_passe(passwordEncoder.encode(request.getMot_de_passe()));
        utilisateur.setRole(Role.STAGIAIRE);
        utilisateur.setValide(false);

        // Générer un ID temporaire
        long tempId = idSequence++;
        utilisateur.setId(tempId);
        demandesEnAttente.put(tempId, utilisateur);

        // Envoi email admin
        emailService.sendValidationEmailToAdmin(utilisateur);

        return utilisateur;
    }

    public void validerUtilisateur(Long utilisateurId) {
        Utilisateur utilisateur = demandesEnAttente.get(utilisateurId);
        if (utilisateur == null) {
            throw new RuntimeException("Demande non trouvée.");
        }

        utilisateur.setValide(true);
        utilisateurRepository.save(utilisateur); //+bd
        demandesEnAttente.remove(utilisateurId);

        emailService.sendConfirmationToStagiaire(utilisateur.getEmail(), true);
        System.out.println("Utilisateur validé : " + utilisateur.getEmail());
    }

    public void refuserUtilisateur(Long utilisateurId) {
        Utilisateur utilisateur = demandesEnAttente.remove(utilisateurId);
        if (utilisateur == null) {
            throw new RuntimeException("Demande non trouvée ou déjà traitée.");
        }

        emailService.sendConfirmationToStagiaire(utilisateur.getEmail(), false);
        System.out.println(" Utilisateur refusé et non enregistré : " + utilisateur.getEmail());
    }

    public String login(String email, String motDePasse) {
        Utilisateur utilisateur = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        if (!utilisateur.isValide() && utilisateur.getRole() == Role.STAGIAIRE) {
            throw new RuntimeException("Votre compte stagiaire est en attente de validation.");
        }

        if (!passwordEncoder.matches(motDePasse, utilisateur.getMot_de_passe())) {
            throw new RuntimeException("Mot de passe incorrect.");
        }

        return "Connexion réussie ! Bienvenue " + utilisateur.getNom() + " " + utilisateur.getPrenom();
    }

    // Pour accès dans AdminController
    public Utilisateur getDemandeTemporaire(Long id) {
        return demandesEnAttente.get(id);
    }

    public Collection<Utilisateur> getAllDemandes() {
        return demandesEnAttente.values();
    }
}
