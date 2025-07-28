package com.stagiaflow.projectservice.services;

import com.stagiaflow.projectservice.entities.Projet;
import com.stagiaflow.projectservice.entities.User;
import com.stagiaflow.projectservice.repository.ProjetRepository;
import com.stagiaflow.projectservice.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjetService {

    @Autowired
    private ProjetRepository projetRepository;

    @Autowired
    private UserRepository userRepository;

    // Créer un projet avec un stagiaire affecté
    public Projet createProjet(Projet projet, Long stagiaireId) {
        Projet savedProjet = projetRepository.save(projet);
        if (stagiaireId != null) {
            User stagiaire = userRepository.findById(stagiaireId).orElse(null);
            if (stagiaire != null) {
                stagiaire.setProjet(savedProjet);
                userRepository.save(stagiaire);
            }
        }
        return savedProjet;
    }

    // Liste des projets d’un encadrant
    public List<Projet> getProjetsByEncadrant(Long encadrantId) {
        return projetRepository.findByEncadrantId(encadrantId);
    }

    // Détails d’un projet
    public Projet getProjetById(Long projetId) {
        return projetRepository.findById(projetId).orElse(null);
    }

    // Affecter un stagiaire à un projet (après création)
    public void assignStagiaireToProjet(Long projetId, Long stagiaireId) {
        Projet projet = projetRepository.findById(projetId).orElse(null);
        User stagiaire = userRepository.findById(stagiaireId).orElse(null);
        if (projet != null && stagiaire != null) {
            stagiaire.setProjet(projet);
            userRepository.save(stagiaire);
        }
    }
}
