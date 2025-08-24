import { Component, OnInit } from '@angular/core';
import { ProjetService } from '../services/projet.service';
import { AuthService } from '../services/auth.service';
import { Chart } from 'chart.js';

@Component({
  selector: 'app-dashboard-component',
  templateUrl: './dashboard-component.component.html',
  styleUrls: ['./dashboard-component.component.css']
})
export class DashboardComponentComponent implements OnInit {
  stats: any = {};
  loading = true;
  error: string | null = null;
  objectKeys = Object.keys;

  constructor(
    private projetService: ProjetService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const encadrantId = this.authService.getCurrentUserId();

    if (!encadrantId) {
      this.error = 'Utilisateur non connecté';
      this.loading = false;
      return;
    }

    this.projetService.getStatsForEncadrant(encadrantId).subscribe({
      next: (data: any) => {
        this.stats = data;
        this.loading = false;

        // Génération d’un donut par projet
        setTimeout(() => {
          for (let project of Object.keys(this.stats)) {
            const s = this.stats[project];
            new Chart(`chart-${project}`, {
              type: 'doughnut',
              data: {
                labels: ['À faire', 'En cours', 'Terminé', 'Bloqué'],
                datasets: [{
                  data: [s.aFaire, s.enCours, s.termine, s.bloque],
                  backgroundColor: ['#9e9e9e', '#1565c0', '#2e7d32', '#ef6c00']
                }]
              },
              options: {
                plugins: {
                  legend: { position: 'bottom' }
                }
              }
            });
          }
        }, 0);
      },
      error: (err: any) => {
        console.error(err);
        this.error = 'Erreur lors du chargement des statistiques';
        this.loading = false;
      }
    });
  }
}
