import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DemoTourComponent } from '../../shared/demo-tour/demo-tour.component';

@Component({
  selector: 'app-help',
  standalone: true,
  imports: [CommonModule, RouterLink, DemoTourComponent],
  templateUrl: './help.component.html',
  styleUrls: ['./help.component.css']
})
export class HelpComponent {
  activeSection = 'overview';

  sections = [
    { id: 'overview',   label: 'What is Astrolabe?' },
    { id: 'onboarding', label: 'Getting Started' },
    { id: 'alerts',     label: 'Understanding Alerts' },
    { id: 'feedback',   label: 'Feedback Loop' },
    { id: 'sku-status', label: 'SKU Status' },
    { id: 'faq',        label: 'FAQ' },
  ];

  scrollTo(id: string) {
    this.activeSection = id;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
