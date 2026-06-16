import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent {
  // Temporarily hidden — re-enable by setting to true when auth is ready
  readonly showSignIn = false;

  showQuote = false;
  quote = { email: '', firstName: '', lastName: '', company: '', stores: '', message: '' };
  submitted = false;

  openQuote()  { this.showQuote = true; }
  closeQuote() { this.showQuote = false; this.submitted = false; }

  submitQuote() {
    this.submitted = true;
  }
}
