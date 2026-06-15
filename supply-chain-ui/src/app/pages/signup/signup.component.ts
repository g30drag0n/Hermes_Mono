import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  name      = '';
  email     = '';
  company   = '';
  password  = '';
  confirm   = '';
  submitted = false;
  error     = '';

  submit() {
    this.error = '';
    if (this.password !== this.confirm) {
      this.error = 'Passwords do not match.';
      return;
    }
    if (this.password.length < 8) {
      this.error = 'Password must be at least 8 characters.';
      return;
    }
    // MVP: no real registration endpoint yet — show confirmation
    this.submitted = true;
  }
}
