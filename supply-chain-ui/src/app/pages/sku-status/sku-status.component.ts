import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { OnboardingService } from '../../services/onboarding.service';
import { AlertService } from '../../services/alert.service';
import { AuthService } from '../../services/auth.service';
import { SkuUpload } from '../../models/sku.model';

@Component({
  selector: 'app-sku-status',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sku-status.component.html',
  styleUrls: ['./sku-status.component.css']
})
export class SkuStatusComponent implements OnInit {
  skus: SkuUpload[] = [];
  filtered: SkuUpload[] = [];
  loading = false;
  error   = '';

  filterCommodity = '';
  filterText      = '';
  commodities: string[] = [];
  activeAlertSkus = new Set<string>();

  constructor(
    private onboarding: OnboardingService,
    private alertSvc: AlertService,
    public  auth: AuthService
  ) {}

  ngOnInit() { this.load(); }

  load() {
    const storeId = this.auth.getStoreId();
    if (!storeId) { this.error = 'Set a Facility ID in the nav bar first.'; return; }

    this.loading = true;
    this.error   = '';

    forkJoin({
      skus:   this.onboarding.listSkus(storeId),
      alerts: this.alertSvc.getAlerts(storeId),
    }).subscribe({
      next: ({ skus, alerts }) => {
        this.skus = skus;
        this.commodities = [...new Set(skus.map(s => s.commodity).filter(Boolean))] as string[];
        this.activeAlertSkus = new Set(
          alerts.filter(a => a.useful == null && a.skuId).map(a => a.skuId)
        );
        this.applyFilter();
        this.loading = false;
      },
      error: () => { this.error = 'Failed to load data.'; this.loading = false; }
    });
  }

  applyFilter() {
    this.filtered = this.skus.filter(s => {
      const matchCommodity = !this.filterCommodity || s.commodity === this.filterCommodity;
      const matchText      = !this.filterText ||
        s.skuName.toLowerCase().includes(this.filterText.toLowerCase()) ||
        s.skuId.toLowerCase().includes(this.filterText.toLowerCase());
      return matchCommodity && matchText;
    });
  }

  get matchedCount()   { return this.skus.filter(s => s.commodity).length; }
  get unmatchedCount() { return this.skus.filter(s => !s.commodity).length; }

  get byCommodity(): Record<string, number> {
    return this.skus.reduce((acc, s) => {
      if (s.commodity) acc[s.commodity] = (acc[s.commodity] ?? 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }
}
