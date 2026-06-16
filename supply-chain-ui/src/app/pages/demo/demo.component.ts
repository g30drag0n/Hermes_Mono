import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { DemoTourComponent } from '../../shared/demo-tour/demo-tour.component';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [CommonModule, RouterLink, DemoTourComponent],
  templateUrl: './demo.component.html',
  styleUrls: ['./demo.component.css']
})
export class DemoComponent {
  // Temporarily hidden — re-enable by setting to true when auth is ready
  readonly showSignIn = false;

  constructor(private router: Router) {}

  meetHermes() {
    localStorage.setItem('sc_token',    'dev-bypass-token');
    localStorage.setItem('sc_username', 'brydaigh');
    localStorage.setItem('sc_store_id', 'store-001');
    this.router.navigate(['/alerts']);
  }
}
