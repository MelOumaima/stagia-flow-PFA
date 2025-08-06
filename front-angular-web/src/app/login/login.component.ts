import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../services/auth.service'; // ← ajuste le chemin si besoin

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  get email() {
    return this.loginForm.get('email')!;
  }

  get password() {
    return this.loginForm.get('password')!;
  }

  onSubmit() {
    if (this.loginForm.valid) {
      const { email, password } = this.loginForm.value;

      this.http.post<any>('http://localhost:8081/api/users/login', { email, password })
        .subscribe({
          next: (user) => {
            this.authService.setUser(user); // stocker utilisateur
            console.log('Connexion réussie', user);
            this.router.navigate(['/home']);
          },
          error: (err) => {
            console.error('Erreur de connexion', err);
            this.errorMessage = 'Email ou mot de passe incorrect';
          }
        });
    }
  }
}


