import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { NotificationItem } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/notifications`;

  getAll(): Observable<NotificationItem[]> {
    return this.http.get<NotificationItem[]>(this.url);
  }

  sendReminders(): Observable<{ message: string; count: number }> {
    return this.http.post<{ message: string; count: number }>(`${this.url}/send-reminders`, {});
  }
}
