import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { EncadrantComponent } from './encadrant/encadrant.component';

import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatTabsModule } from '@angular/material/tabs';


import { AccueilComponentComponent } from './accueil-component/accueil-component.component';
import { ProjetsComponentComponent } from './projets-component/projets-component.component';
import { DashboardComponentComponent } from './dashboard-component/dashboard-component.component';
import { SettingsComponentComponent } from './settings-component/settings-component.component';
import { CompteComponentComponent } from './compte-component/compte-component.component';
import { LoginComponent } from './login/login.component';
import { AjouterProjetComponentComponent } from './ajouter-projet-component/ajouter-projet-component.component';
import { ProjetDetailComponent } from './projet-detail/projet-detail.component';



@NgModule({
  declarations: [
    AppComponent,
    EncadrantComponent,
    AccueilComponentComponent,
    ProjetsComponentComponent,
    DashboardComponentComponent,
    SettingsComponentComponent,
    CompteComponentComponent,
    LoginComponent,
    AjouterProjetComponentComponent,
    ProjetDetailComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
    MatListModule,
    MatButtonModule,
    MatMenuModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    HttpClientModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDividerModule,
    MatSnackBarModule,
    MatExpansionModule,
    MatSelectModule,
    MatOptionModule,
    MatTabsModule,



  ],
  providers: [
    provideAnimationsAsync()
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
