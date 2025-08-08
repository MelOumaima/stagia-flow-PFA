// Importation des modules nécessaires
import { Component, OnInit } from '@angular/core';
import { AdminService } from '../services/admin.service';

// Déclaration du composant Angular avec le sélecteur et le template
@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
})
export class AdminDashboardComponent implements OnInit {

  // Tableau qui contiendra la liste des stagiaires en attente
  stagiaires: any[] = [];

  // Injection du service AdminService dans le constructeur
  constructor(private adminService: AdminService) {}

  // Méthode appelée automatiquement lors de l'initialisation du composant
  ngOnInit(): void {
    this.loadStagiaires(); // Chargement des stagiaires en attente dès le démarrage
  }

  // Récupère la liste des stagiaires en attente depuis le backend
  loadStagiaires() {
    this.adminService.getStagiairesEnAttente().subscribe({
      next: (data) => this.stagiaires = data, // Remplit le tableau avec les données reçues
      error: (err) => console.error('Erreur chargement', err), // Affiche une erreur en cas d'échec
    });
  }

  // Envoie une requête pour valider un stagiaire donné par son ID
  valider(id: number) {
    this.adminService.validerStagiaire(id).subscribe({
      next: () => {
        alert('Stagiaire validé');  // Affiche une confirmation
        this.loadStagiaires();      // Recharge la liste après validation
      },
      error: () => alert('Erreur lors de la validation'), // Message d'erreur si échec
    });
  }

  // Envoie une requête DELETE pour refuser (supprimer) un stagiaire donné par son ID
  refuser(id: number) {
    this.adminService.refuserStagiaire(id).subscribe({
      next: () => {
        alert('Stagiaire refusé');  // Affiche une confirmation
        this.loadStagiaires();      // Recharge la liste après refus
      },
      error: () => alert('Erreur lors du refus'), // Message d'erreur si échec
    });
  }
}
