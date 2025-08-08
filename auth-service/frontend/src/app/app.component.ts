import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatOptionModule } from '@angular/material/core';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    HttpClientModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSelectModule,
    MatOptionModule
  ]
})
export class AppComponent implements OnInit {
  mode: 'register' | 'login' = 'register';

  registerForm!: FormGroup;
  loginForm!: FormGroup;
  message: string = '';

  roles = [
    { value: 'ADMIN', label: 'Administrateur' },
    { value: 'ENCADRANT', label: 'Encadrant' },
    { value: 'STAGIAIRE', label: 'Stagiaire' }
  ];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    this.registerForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      mot_de_passe: ['', [Validators.required, Validators.minLength(6)]],
      role: [this.roles[0].value, Validators.required]
    });

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      mot_de_passe: ['', Validators.required]
    });
  }

  onRegister() {
    if (this.registerForm.valid) {
      const formData = this.registerForm.value;
      this.http.post('http://localhost:8080/api/auth/register', formData).subscribe({
        next: () => {
          this.message = '✅ Merci pour votre inscription. Veuillez attendre la validation.';
          this.registerForm.reset();
        },
        error: (error) => {
          if (error.status === 500 && error.error?.message?.includes('Email déjà utilisé')) {
            this.message = 'Cet email est déjà utilisé.';
          } else {
            this.message = ' Échec de l\'inscription. Veuillez réessayer.';
          }
        }
      });
    } else {
      this.message = ' Formulaire invalide. Veuillez remplir tous les champs.';
    }
  }

  onLogin() {
    if (this.loginForm.valid) {
      this.http.post('http://localhost:8080/api/auth/login', {
        email: this.loginForm.value.email,
        mot_de_passe: this.loginForm.value.mot_de_passe
      }).subscribe({
        next: (res) => {
          console.log('Connexion réussie:', res);
          this.message = 'Connexion réussie !';
          // Par exemple, tu peux rediriger après connexion
          // this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          console.error('Erreur connexion:', err.error);
          this.message = 'Erreur lors de la connexion : ' + err.error;
        }
      });
    } else {
      this.message = 'Veuillez remplir correctement tous les champs.';
    }
  }

}
