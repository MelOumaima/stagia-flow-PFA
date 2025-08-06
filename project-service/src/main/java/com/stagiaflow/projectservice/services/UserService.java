package com.stagiaflow.projectservice.services;

import com.stagiaflow.projectservice.entities.Role;
import com.stagiaflow.projectservice.entities.User;
import com.stagiaflow.projectservice.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;


@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;

    // Tous les stagiaires
    public List<User> getAllStagiaires() {
        return userRepository.findByRole(Role.STAGIAIRE);
    }

    // Tous les encadrants
    public List<User> getAllEncadrants() {
        return userRepository.findByRole(Role.ENCADRANT);
    }

    // Rechercher par nom ou email
    public List<User> searchUsers(String keyword) {
        return userRepository.findByFirstNameContainingIgnoreCaseOrEmailContainingIgnoreCase(keyword, keyword);
    }

    // Utilisateur par ID
    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    public User findByEmail(String email) {
        return userRepository.findByEmail(email).orElse(null);
    }

}
