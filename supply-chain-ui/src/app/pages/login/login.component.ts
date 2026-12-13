import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username = '';
  password = '';
  storeId  = '';
  error    = '';
  loading  = false;

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    this.error   = '';
    this.loading = true;

    this.auth.login(this.username, this.password, this.storeId).subscribe({
      next: () => this.router.navigate(['/alerts']),
      error: () => {
        this.error   = 'Invalid credentials. Please try again.';
        this.loading = false;
      }
    });
  }
}
