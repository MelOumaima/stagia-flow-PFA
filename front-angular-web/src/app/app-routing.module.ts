import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';
import { ChatComponent } from './chat/chat.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },

  {
    path: 'home',
    component: HomeComponent, // contient le layout global (toolbar, sidenav)
    children: [
      { path: 'chat', component: DiscussionComponent },
      // { path: 'about', component: AboutComponent }, // Ajoute d'autres enfants ici
      // { path: '', component: AccueilComponent }, // page d'accueil par défaut sous /home
    ]
  },

{ path: '', component: LoginComponent },
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }



