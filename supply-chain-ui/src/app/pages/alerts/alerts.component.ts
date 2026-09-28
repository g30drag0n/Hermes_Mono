import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertService, FeedbackPayload } from '../../services/alert.service';
import { AuthService } from '../../services/auth.service';
import { AlertLog } from '../../models/alert.model';

const ACTIONS = [
  'Ordered extra inventory',
  'Found alternative supplier',
  'Adjusted order quantity',
  'Notified procurement team',
  'Other',
];

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './alerts.component.html',
  styleUrls: ['./alerts.component.css']
})
export class AlertsComponent implements OnInit {
  alerts: AlertLog[] = [];
  filtered: AlertLog[] = [];
  loading = false;
  error   = '';

  expandedId: number | null = null;
  feedbackState: Record<number, 'pending' | 'action' | 'done'> = {};
  selectedAction: Record<number, string> = {};
  freeText: Record<number, string> = {};

  filterCommodity = '';
  commodities: string[] = [];
  actions = ACTIONS;

  constructor(
    private alertService: AlertService,
    public  auth: AuthService
  ) {}

  ngOnInit() { this.load(); }

  load() {
    const storeId = this.auth.getStoreId();
    if (!storeId) { this.error = 'Set a Store ID in the nav bar first.'; return; }

    this.loading = true;
    this.error   = '';
    this.alertService.getAlerts(storeId).subscribe({
      next: data => {
        this.alerts = data.sort((a, b) =>
          new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
        this.commodities = [...new Set(data.map(a => this.parseCommodity(a)))].filter(Boolean);
        this.applyFilter();
        this.loading = false;
      },
      error: () => { this.error = 'Failed to load alerts.'; this.loading = false; }
    });
  }

  applyFilter() {
    this.filtered = this.filterCommodity
      ? this.alerts.filter(a => this.parseCommodity(a) === this.filterCommodity)
      : [...this.alerts];
  }

  toggle(id: number) {
    this.expandedId = this.expandedId === id ? null : id;
  }

  parseSuggestions(raw: string | null): string[] {
    if (!raw) return [];
    try { return JSON.parse(raw); } catch { return [raw]; }
  }

  parseCommodity(a: AlertLog): string {
    return a.headline?.split('—')[1]?.split(' ')[1]?.trim() ?? '';
  }

  markUseful(alert: AlertLog, useful: boolean) {
    if (useful) {
      this.feedbackState[alert.id] = 'action';
    } else {
      this.submitFeedback(alert, false);
    }
  }

  submitAction(alert: AlertLog) {
    this.submitFeedback(alert, true, this.selectedAction[alert.id], this.freeText[alert.id]);
  }

  private submitFeedback(alert: AlertLog, useful: boolean, action?: string, free?: string) {
    const payload: FeedbackPayload = {
      useful,
      actionTaken: action,
      freeText: free,
    };
    this.alertService.submitFeedback(alert.id, payload).subscribe({
      next: () => { alert.useful = useful; this.feedbackState[alert.id] = 'done'; },
      error: () => { this.feedbackState[alert.id] = 'done'; alert.useful = useful; }
    });
  }

  formatDate(iso: string) {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  get newCount()      { return this.alerts.filter(a => a.useful == null).length; }
  get usefulCount()   { return this.alerts.filter(a => a.useful === true).length; }
}
