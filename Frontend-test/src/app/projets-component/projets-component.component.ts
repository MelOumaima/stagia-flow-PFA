import { Component, OnInit } from '@angular/core';
import { ProjetService } from '../services/projet.service';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-projets-component',
  templateUrl: './projets-component.component.html',
  styleUrls: ['./projets-component.component.css']
})
export class ProjetsComponentComponent implements OnInit {
  public projets: any[] = [];

  constructor(
    private projetService: ProjetService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const encadrantId = this.authService.getCurrentUserId();
    console.log('ID encadrant connecté :', encadrantId);

    if (encadrantId !== null) {
      this.projetService.getProjetsByEncadrant(encadrantId).subscribe({
        next: (data) => {
          console.log('Projets récupérés :', data);
          this.projets = data;
        },
        error: (err) => {
          console.error('Erreur lors du chargement des projets de l\'encadrant', err);
        }
      });
    } else {
      console.warn("Aucun encadrant connecté.");
      this.router.navigate(['/login']); // ou autre page
    }
  }

  voirDetails(id: number): void {
    this.router.navigate(['/encadrant/projet', id]);
  }
}
