import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProjetService } from '../../services/projet.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-projets-stagiaire',
  templateUrl: './projets-stagiaire.component.html',
  styleUrls: ['./projets-stagiaire.component.css']
})
export class ProjetsStagiaireComponent implements OnInit {
  projet: any | null = null;
  loading = true;
  error: string | null = null;

  constructor(
    private projetService: ProjetService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const stagiaireId = this.authService.getCurrentUserId?.();
    if (stagiaireId == null) {
      this.error = 'Utilisateur non connecté.';
      this.loading = false;
      return;
    }

    // ⚠️ nécessite l’endpoint backend /projets/stagiaire/{id}
    this.projetService.getProjetByStagiaire(stagiaireId).subscribe({
      next: (p) => {
        this.projet = p || null;
        this.loading = false;
      },
      error: (err) => {
        // 404 => aucun projet affecté
        if (err?.status === 404) {
          this.projet = null;
          this.loading = false;
          return;
        }
        this.error = 'Erreur lors du chargement du projet.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  goToDetails(): void {
    if (this.projet?.id) {
      this.router.navigate(['/stagiaire/projets', this.projet.id]);
    }
  }

  downloadCahier(): void {
    const file = this.projet?.file;
    if (!file) return;
    const url = `http://localhost:8082/api/projets/uploads/${encodeURIComponent(file)}`;
    window.open(url, '_blank');
  }
}
