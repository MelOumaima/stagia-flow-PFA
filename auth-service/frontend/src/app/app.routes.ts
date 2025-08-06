// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { AppComponent } from './app.component';
// importe ici tes autres composants si nécessaire

export const routes: Routes = [
  { path: '', component: AppComponent },
  // ex : { path: 'admin', component: AdminDashboardComponent },
];
