// src/main/java/com/stagiaflow/projectservice/controller/TacheController.java
package com.stagiaflow.projectservice.controller;

import com.stagiaflow.projectservice.dto.TacheDTO;
import com.stagiaflow.projectservice.services.TacheService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projets")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class TacheController {

    private final TacheService tacheService;

    // Créer une tâche
    @PostMapping("/taches")
    public ResponseEntity<TacheDTO> create(@RequestBody TacheDTO dto) {
        return ResponseEntity.ok(tacheService.create(dto));
    }

    @GetMapping("/{projetId}/taches")
    public ResponseEntity<List<TacheDTO>> listByProjet(@PathVariable("projetId") Long projetId) {
        return ResponseEntity.ok(tacheService.listByProjet(projetId));
    }

    @PutMapping("/taches/{tacheId}")
    public ResponseEntity<TacheDTO> update(@PathVariable("tacheId") Long tacheId,
                                           @RequestBody TacheDTO dto) {
        return ResponseEntity.ok(tacheService.update(tacheId, dto));
    }

    @DeleteMapping("/taches/{tacheId}")
    public ResponseEntity<Void> delete(@PathVariable("tacheId") Long tacheId) {
        tacheService.delete(tacheId);
        return ResponseEntity.noContent().build();
    }

}
