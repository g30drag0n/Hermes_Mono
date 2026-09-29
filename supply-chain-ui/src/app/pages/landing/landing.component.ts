import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

// Replace with your deployed Azure Function URL after `func azure functionapp publish`
const QUOTE_API_URL = 'https://astrolabe-quote-fn-hfgpgzh8e0a2gbd6.westus3-01.azurewebsites.net/api/requestquote';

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

  showQuote    = false;
  quote        = { email: '', firstName: '', lastName: '', company: '', stores: '', message: '' };
  submitted    = false;
  submitting   = false;
  submitError  = '';

  constructor(private http: HttpClient) {}

  openQuote()  { this.showQuote = true; }
  closeQuote() {
    this.showQuote   = false;
    this.submitted   = false;
    this.submitError = '';
  }

  submitQuote() {
    this.submitting  = true;
    this.submitError = '';

    this.http.post(QUOTE_API_URL, this.quote).subscribe({
      next: () => {
        this.submitting = false;
        this.submitted  = true;
      },
      error: () => {
        this.submitting  = false;
        this.submitError = 'Something went wrong — please email us at hello@wandrellabs.com.';
      }
    });
  }
}
