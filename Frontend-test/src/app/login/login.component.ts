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

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  login(): void {
    const email = this.loginForm.value.email;
    const password = this.loginForm.value.password;

    this.authService.login(email, password).subscribe({
      next: () => {
        if (this.authService.roles.includes('ENCADRANT')) {
          this.router.navigateByUrl("/encadrant");
        } else if (this.authService.roles.includes('STAGIAIRE')) {
          this.router.navigateByUrl("/stagiaire");
        } else {
          this.router.navigateByUrl("/");
        }
      },
      error: () => {
        alert('Email ou mot de passe incorrect.');
      }
    });
  }
}
