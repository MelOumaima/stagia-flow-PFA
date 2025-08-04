import { Component, OnInit } from '@angular/core';

import { switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',  // ou inline template
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  // Référence au sidenav pour contrôler son ouverture/fermeture
 isDrawerOpen = false;

  toggleDrawer() {
    this.isDrawerOpen = !this.isDrawerOpen;
  }
}
