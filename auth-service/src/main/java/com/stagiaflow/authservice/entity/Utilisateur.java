// Utilisateur.java
package com.stagiaflow.authservice.entity;

import jakarta.persistence.*;
import lombok.Data;
import javax.naming.Name;

@Entity
@Table(name = "utilisateur")
@Data
public class Utilisateur {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private String prenom;
    private String email;
    private String mot_de_passe;

    public void setId(Long id) {
        this.id = id;
    }

    @Enumerated(EnumType.STRING)
    private Role role;

    public Role getRole() {
        return role;
    }

    @Column(name = "valide")
    private boolean valide = false;


}
