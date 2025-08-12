import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';
import { ChatComponent } from './chat/chat.component';
import { RegisterComponent } from './register/register.component';
import { LoginComponent } from './login/login.component';
const routes: Routes = [
  // Page d'inscription/connexion
  { path: '', component: LoginComponent },
   { path: 'login', component: LoginComponent  },

  / Layout principal avec ses enfants
  {
    path: 'home',
    component: HomeComponent,
    children: [
      { path: 'chat', component: DiscussionComponent },
      // { path: 'about', component: AboutComponent },
      // { path: '', component: AccueilComponent },
    ]
  },
  // Route "wildcard" si aucune autre ne correspond
  { path: '**', redirectTo: 'login' }
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }



