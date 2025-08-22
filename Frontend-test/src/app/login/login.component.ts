import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

login(): void {
  if (this.loginForm.invalid) return;

  const { email, password } = this.loginForm.value;

  this.authService.login(email, password).subscribe({
    next: (user) => {
      this.authService.setUser(user);

      // Affichage dans la console du user connecté
      console.log('Connexion réussie, currentUser:', this.authService.getUser());

      // Redirection selon rôle
      if (user.role === 'ENCADRANT') {
        this.router.navigateByUrl('/encadrant');
      } else if (user.role === 'STAGIAIRE') {
        this.router.navigateByUrl('/stagiaire');
      } else if (user.role === 'ADMIN') {
        this.router.navigateByUrl('/admin');
      } else {
        this.router.navigateByUrl('/');
      }
    },
    error: () => {
      this.errorMessage = 'Email ou mot de passe incorrect.';
    }
  });
}

}
