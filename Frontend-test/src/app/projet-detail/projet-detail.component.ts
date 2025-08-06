import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProjetService } from '../services/projet.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-projet-detail',
  templateUrl: './projet-detail.component.html',
  styleUrls: ['./projet-detail.component.scss']
})
export class ProjetDetailComponent implements OnInit {

  projet: any;
  projetId!: number;

  stagiaireForm!: FormGroup;
  tacheForm!: FormGroup;

  tabIndex: number = 0;

  constructor(
    private route: ActivatedRoute,
    private projetService: ProjetService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.projetId = +idParam;
      this.chargerProjet();
    }

    this.stagiaireForm = this.fb.group({
      stagiaireId: ['', Validators.required]
    });

    this.tacheForm = this.fb.group({
      titre: ['', Validators.required],
      description: ['', Validators.required],
      statut: ['EN_ATTENTE', Validators.required]
    });
  }

  chargerProjet(): void {
    this.projetService.getProjetById(this.projetId).subscribe({
      next: (data) => {
        this.projet = data;
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Erreur lors du chargement du projet', 'Fermer', { duration: 3000 });
      }
    });
  }

  affecterStagiaire(): void {
    if (this.stagiaireForm.invalid) return;

    const stagiaireId = this.stagiaireForm.value.stagiaireId;

    this.projetService.assignStagiaire(this.projetId, stagiaireId).subscribe({
      next: () => {
        this.snackBar.open('Stagiaire affecté avec succès', 'Fermer', { duration: 3000 });
        this.stagiaireForm.reset();
        this.chargerProjet();
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Erreur lors de l\'affectation du stagiaire', 'Fermer', { duration: 4000 });
      }
    });
  }

  ajouterTache(): void {
    if (this.tacheForm.invalid) return;

    const tache = {
      ...this.tacheForm.value,
      projetId: this.projetId
    };

    this.projetService.ajouterTacheAuProjet(tache).subscribe({
      next: () => {
        this.snackBar.open('Tâche ajoutée avec succès', 'Fermer', { duration: 3000 });
        this.tacheForm.reset({ statut: 'EN_ATTENTE' });
        this.chargerProjet();
      },
      error: (err: any) => {
        console.error(err);
        this.snackBar.open('Erreur lors de l\'ajout de la tâche', 'Fermer', { duration: 4000 });
      }
    });
  }
}
