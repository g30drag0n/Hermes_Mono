import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OnboardingService } from '../../services/onboarding.service';
import { AuthService } from '../../services/auth.service';
import { ConfirmationResponse, SkuMapping } from '../../models/sku.model';

type Tab = 'skus' | 'bundles';
type SkuPhase = 'idle' | 'uploading' | 'review' | 'confirming' | 'done' | 'error';
type BundlePhase = 'idle' | 'uploading' | 'done' | 'error';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.css']
})
export class UploadComponent implements OnInit {
  activeTab: Tab = 'skus';

  // SKU tab state
  skuFile: File | null = null;
  skuPhase: SkuPhase = 'idle';
  confirmation: ConfirmationResponse | null = null;
  commodities: string[] = [];
  loadingCommodities = true;
  skuError = '';
  confirmResult: any = null;

  // Bundle tab state
  bundleFile: File | null = null;
  bundlePhase: BundlePhase = 'idle';
  bundleError = '';
  bundleResult: any = null;

  constructor(
    private onboarding: OnboardingService,
    public  auth: AuthService
  ) {}

  ngOnInit() {
    this.onboarding.getCommodities().subscribe({
      next: r  => { this.commodities = r.commodities; this.loadingCommodities = false; },
      error: () => { this.loadingCommodities = false; }
    });
  }

  // ── SKU tab ──────────────────────────────────────────────────

  onSkuFile(event: Event) {
    const input = event.target as HTMLInputElement;
    this.skuFile = input.files?.[0] ?? null;
    this.skuPhase = 'idle';
    this.confirmation = null;
    this.skuError = '';
  }

  uploadSkus() {
    if (!this.skuFile) return;
    const storeId = this.auth.getStoreId();
    if (!storeId) { this.skuError = 'Set a Store ID in the nav bar first.'; return; }

    this.skuPhase = 'uploading';
    this.onboarding.uploadSkuCsv(storeId, this.skuFile).subscribe({
      next: res => {
        this.confirmation = res;
        this.skuPhase = 'review';
      },
      error: () => { this.skuError = 'Upload failed. Check CSV format.'; this.skuPhase = 'error'; }
    });
  }

  confirmSkus() {
    if (!this.confirmation) return;
    const storeId = this.auth.getStoreId();
    const mappings = this.confirmation.mappings.filter(m => m.inferredCommodity);
    this.skuPhase = 'confirming';

    this.onboarding.confirmSkus(storeId, mappings).subscribe({
      next: res => { this.confirmResult = res; this.skuPhase = 'done'; },
      error: () => { this.skuError = 'Confirm failed.'; this.skuPhase = 'error'; }
    });
  }

  resetSku() {
    this.skuFile = null; this.skuPhase = 'idle';
    this.confirmation = null; this.skuError = ''; this.confirmResult = null;
  }

  badgeClass(confidence: string) {
    return { 'badge-high': confidence === 'high', 'badge-medium': confidence === 'medium', 'badge-low': confidence === 'low' };
  }

  get sortedMappings(): SkuMapping[] {
    if (!this.confirmation) return [];
    const order: Record<string, number> = { low: 0, medium: 1, high: 2 };
    return [...this.confirmation.mappings].sort((a, b) => order[a.confidence] - order[b.confidence]);
  }

  // ── Bundle tab ───────────────────────────────────────────────

  onBundleFile(event: Event) {
    const input = event.target as HTMLInputElement;
    this.bundleFile = input.files?.[0] ?? null;
    this.bundlePhase = 'idle';
    this.bundleError = '';
  }

  uploadBundles() {
    if (!this.bundleFile) return;
    const storeId = this.auth.getStoreId();
    if (!storeId) { this.bundleError = 'Set a Store ID in the nav bar first.'; return; }

    this.bundlePhase = 'uploading';
    this.onboarding.uploadBundleCsv(storeId, this.bundleFile).subscribe({
      next: res => { this.bundleResult = res; this.bundlePhase = 'done'; },
      error: () => { this.bundleError = 'Upload failed. Check CSV format.'; this.bundlePhase = 'error'; }
    });
  }

  resetBundle() {
    this.bundleFile = null; this.bundlePhase = 'idle';
    this.bundleError = ''; this.bundleResult = null;
  }
}
