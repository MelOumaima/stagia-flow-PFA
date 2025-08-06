package com.stagiaflow.authservice.repository;
import com.stagiaflow.authservice.entity.Role;
import com.stagiaflow.authservice.entity.Utilisateur;
import java.util.Optional;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByEmail(String email);
    boolean existsByEmail(String email);
    List<Utilisateur> findByRole(Role role);
    List<Utilisateur> findByRoleAndValideFalse(Role role);
}

