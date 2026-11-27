import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardStats, QueueItem } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private url = environment.apiUrl;

  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.url}/dashboard/stats`);
  }

  getDoctorQueue(doctorId: number): Observable<QueueItem[]> {
    return this.http.get<QueueItem[]>(`${this.url}/queue/doctor/${doctorId}/today`);
  }

  getNowServing(): Observable<QueueItem[]> {
    return this.http.get<QueueItem[]>(`${this.url}/queue/now-serving`);
  }
}
