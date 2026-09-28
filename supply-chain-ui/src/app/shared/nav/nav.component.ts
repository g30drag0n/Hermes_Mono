import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule, FormsModule],
  templateUrl: './nav.component.html',
  styleUrls: ['./nav.component.css']
})
export class NavComponent {
  storeId: string;

  constructor(public auth: AuthService, private router: Router) {
    this.storeId = auth.getStoreId();
  }

  goHome() {
    this.router.navigate(['/']);
  }

  onStoreChange() {
    this.auth.setStoreId(this.storeId);
  }
}
