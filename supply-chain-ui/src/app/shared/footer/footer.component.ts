import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="site-footer">
      <span>&copy; 2026 Odyssean Labs, LLC. All rights reserved.</span>
      <span class="sep">·</span>
      <span>Hermes&trade; is a trademark of Odyssean Labs, LLC.</span>
      <span class="sep">·</span>
      <span>Supply chain data is provided for informational purposes only and does not constitute financial or procurement advice.</span>
    </footer>
  `,
  styles: [`
    .site-footer {
      border-top: 1.5px solid var(--black);
      padding: 14px 32px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
      font-size: 10px;
      color: var(--grey-500);
      background: var(--white);
      letter-spacing: 0.3px;
    }
    .sep { color: var(--grey-300); }
  `]
})
export class FooterComponent {}
