import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AlertLog } from '../models/alert.model';

export interface FeedbackPayload {
  useful: boolean;
  actionTaken?: string;
  freeText?: string;
}

@Injectable({ providedIn: 'root' })
export class AlertService {

  constructor(private http: HttpClient) {}

  getAlerts(storeId: string): Observable<AlertLog[]> {
    return this.http.get<AlertLog[]>(`/api/admin/alerts/${storeId}`);
  }

  submitFeedback(alertLogId: number, payload: FeedbackPayload): Observable<any> {
    return this.http.post<any>(`/api/feedback/${alertLogId}`, payload);
  }
}
