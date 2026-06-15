import { Component } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavComponent } from './shared/nav/nav.component';
import { FooterComponent } from './shared/footer/footer.component';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, NavComponent, FooterComponent],
  template: `
    <app-nav *ngIf="showChrome"></app-nav>
    <div [class.main-with-nav]="showChrome" class="page-wrap">
      <router-outlet></router-outlet>
    </div>
    <app-footer *ngIf="showChrome"></app-footer>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; min-height: 100vh; }
    .page-wrap { flex: 1; }
    .main-with-nav { padding-top: 56px; }
  `]
})
export class AppComponent {

  private readonly publicRoutes = ['/', '/login', '/signup', '/demo'];

  constructor(public auth: AuthService, private router: Router) {}

  get showChrome(): boolean {
    return !this.publicRoutes.includes(this.router.url);
  }
}
