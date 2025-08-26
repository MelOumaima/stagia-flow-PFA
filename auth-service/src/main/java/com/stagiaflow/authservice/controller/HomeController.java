
package com.stagiaflow.authservice.controller;

import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class HomeController {

    @GetMapping("/home")
    public String home(OAuth2AuthenticationToken authentication) {
        // Après login Azure AD, redirection vers Angular dashboard
        return "redirect:http://localhost:4200/encadrant/dashboard";
    }
}






