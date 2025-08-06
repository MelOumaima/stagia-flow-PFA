import { Component } from '@angular/core';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-encadrant',
  templateUrl: './encadrant.component.html',
  styleUrls: ['./encadrant.component.css']
})
export class EncadrantComponent {
    constructor(public authService : AuthService){
      }

   logout() {
     if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
       this.authService.logout();
     }
   }
}
