import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'] // ✅ "styleUrls" au pluriel
})
export class RegisterComponent implements OnInit {
  mode: 'register' | 'login' = 'register';

  registerForm!: FormGroup;
  loginForm!: FormGroup;
  message: string = '';
  errorMessage: string = '';

  roles = [
    { value: 'ADMIN', label: 'Administrateur' },
    { value: 'ENCADRANT', label: 'Encadrant' },
    { value: 'STAGIAIRE', label: 'Stagiaire' }
  ];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    // Formulaire d'inscription
    this.registerForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      mot_de_passe: ['', [Validators.required, Validators.minLength(6)]],
      role: [this.roles[0].value, Validators.required]
    });

    // Formulaire de connexion
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      mot_de_passe: ['', Validators.required]
    });
  }

  // Inscription
  onRegister() {
    if (this.registerForm.invalid) {
      this.message = '❌ Formulaire invalide. Veuillez remplir tous les champs.';
      return;
    }

    const v = this.registerForm.value;

    const payload = {
      lastName:  v.nom,
      firstName: v.prenom,
      email:     v.email,
      password:  v.mot_de_passe,
      role:      v.role
    };

    this.http.post('http://localhost:8080/api/auth/register', payload).subscribe({
      next: () => {
        this.message = '✅ Merci pour votre inscription. Veuillez attendre la validation.';
        this.registerForm.reset();
      },
      error: (error) => {
        if (error.status === 500 && error.error?.message?.includes('Email déjà utilisé')) {
          this.message = 'Cet email est déjà utilisé.';
        } else {
          this.message = '❌ Échec de l\'inscription. Veuillez réessayer.';
        }
      }
    });
  }


  // Connexion
  onLogin() {
    if (this.loginForm.invalid) {
      this.message = '❌ Veuillez remplir correctement tous les champs.';
      return;
    }

    const { email, mot_de_passe } = this.loginForm.value;

    this.authService.login(email, mot_de_passe).subscribe({
      next: (user) => {
        this.authService.setUser(user);
        console.log('Connexion réussie, currentUser:', this.authService.getUser());

        // Redirection selon rôle
        switch (user.role) {
          case 'ENCADRANT':
            this.router.navigateByUrl('/encadrant');
            break;
          case 'STAGIAIRE':
            this.router.navigateByUrl('/stagiaire');
            break;
          case 'ADMIN':
            this.router.navigateByUrl('/admin');
            break;
          default:
            this.router.navigateByUrl('/');
        }
      },
      error: () => {
        this.errorMessage = '❌ Email ou mot de passe incorrect.';
      }
    });
  }
}
