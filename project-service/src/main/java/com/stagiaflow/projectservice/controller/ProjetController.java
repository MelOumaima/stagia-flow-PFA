package com.stagiaflow.projectservice.controller;

import com.stagiaflow.projectservice.entities.Projet;
import com.stagiaflow.projectservice.services.ProjetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/projets")
@CrossOrigin(origins = "*")
public class ProjetController {

    @Autowired
    private ProjetService projetService;

    // Créer un projet avec stagiaire
    @PostMapping("/create")
    public Projet createProjet(@RequestBody Projet projet, @RequestParam(name = "stagiaireId", required = false) Long stagiaireId) {
        return projetService.createProjet(projet, stagiaireId);
    }

    // Projets d’un encadrant
    @GetMapping("/encadrant/{encadrantId}")
    public List<Projet> getProjetsByEncadrant(@PathVariable("encadrantId") Long encadrantId) {
        return projetService.getProjetsByEncadrant(encadrantId);
    }


    // Détail d’un projet
    @GetMapping("/{id}")
    public Projet getProjetById(@PathVariable("id") Long id) {
        return projetService.getProjetById(id);
    }

    // Affecter un stagiaire à un projet
    @PutMapping("/{projetId}/assign-stagiaire")
    public void assignStagiaire(@PathVariable("projetId") Long projetId,
                                @RequestParam("stagiaireId") Long stagiaireId) {
        projetService.assignStagiaireToProjet(projetId, stagiaireId);
    }

}
