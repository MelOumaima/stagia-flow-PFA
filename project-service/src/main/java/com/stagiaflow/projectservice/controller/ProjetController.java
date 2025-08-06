package com.stagiaflow.projectservice.controller;

import com.stagiaflow.projectservice.entities.Projet;
import com.stagiaflow.projectservice.services.ProjetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;


@RestController
@RequestMapping("/api/projets")
@CrossOrigin(origins = "*")
public class ProjetController {

    @Autowired
    private ProjetService projetService;

    // Créer un projet avec stagiaire
//    @PostMapping("/create")
//    public Projet createProjet(@RequestBody Projet projet, @RequestParam(name = "stagiaireId", required = false) Long stagiaireId) {
//        return projetService.createProjet(projet, stagiaireId);
//    }

    @PostMapping("/create")
    public ResponseEntity<Projet> createProjet(
            @RequestParam("titre") String titre,
            @RequestParam("description") String description,
            @RequestParam("dateDebut") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateDebut,
            @RequestParam("dateFin") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFin,
            @RequestParam("encadrantId") Long encadrantId,
            @RequestParam(value = "file", required = false) MultipartFile file) throws IOException {

        String fileName = null;

        if (file != null && !file.isEmpty()) {
            fileName = file.getOriginalFilename();
            Path uploadPath = Paths.get("uploads"); // le dossier où stocker les fichiers

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Sauvegarde physique du fichier
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);
        }

        Projet projet = projetService.createProjetAvecFichier(
                titre, description, dateDebut, dateFin, encadrantId, fileName
        );

        return ResponseEntity.ok(projet);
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

    // Récupérer tous les projets
    @GetMapping
    public List<Projet> getAllProjets() {
        return projetService.getAllProjets();
    }


    @GetMapping("/uploads/{fileName:.+}")
    public ResponseEntity<byte[]> downloadFile(@PathVariable String fileName) throws IOException {
        // 🔓 Décode les caractères URL encodés
        String decodedFileName = URLDecoder.decode(fileName, StandardCharsets.UTF_8);

        Path filePath = Paths.get("uploads").resolve(decodedFileName);

        if (!Files.exists(filePath)) {
            return ResponseEntity.notFound().build();
        }

        byte[] fileContent = Files.readAllBytes(filePath);
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=\"" + decodedFileName + "\"")
                .body(fileContent);
    }
}
