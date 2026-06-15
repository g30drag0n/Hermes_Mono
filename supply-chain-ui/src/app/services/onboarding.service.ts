import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConfirmationResponse, SkuMapping, SkuUpload } from '../models/sku.model';

@Injectable({ providedIn: 'root' })
export class OnboardingService {

  constructor(private http: HttpClient) {}

  uploadSkuCsv(storeId: string, file: File): Observable<ConfirmationResponse> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ConfirmationResponse>(`/api/onboarding/${storeId}/skus`, form);
  }

  confirmSkus(storeId: string, mappings: SkuMapping[]): Observable<any> {
    return this.http.post<any>(`/api/onboarding/${storeId}/skus/confirm`, mappings);
  }

  uploadBundleCsv(storeId: string, file: File): Observable<any> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<any>(`/api/onboarding/${storeId}/product-bundles`, form);
  }

  listSkus(storeId: string): Observable<SkuUpload[]> {
    return this.http.get<SkuUpload[]>(`/api/onboarding/${storeId}/skus`);
  }

  getCommodities(): Observable<{ commodities: string[] }> {
    return this.http.get<{ commodities: string[] }>('/api/admin/commodities');
  }
}
