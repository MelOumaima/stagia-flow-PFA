import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AccueilComponentComponent } from './accueil-component/accueil-component.component';
import { ProjetsComponentComponent } from './projets-component/projets-component.component';
import { DashboardComponentComponent } from './dashboard-component/dashboard-component.component';
import { SettingsComponentComponent } from './settings-component/settings-component.component';
import { CompteComponentComponent } from './compte-component/compte-component.component';
import { LoginComponent } from './login/login.component'
import { EncadrantComponent } from './encadrant/encadrant.component'

const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'encadrant', component: EncadrantComponent },
  { path: 'accueil', component: AccueilComponentComponent },
  { path: 'projets', component: ProjetsComponentComponent },
  { path: 'dashboard', component: DashboardComponentComponent },
  { path: 'settings', component: SettingsComponentComponent },
  { path: 'monCompte', component: CompteComponentComponent }
];



@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
