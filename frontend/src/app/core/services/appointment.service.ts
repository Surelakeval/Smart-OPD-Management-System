import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Appointment, AppointmentRequest, AppointmentStatus, Page } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/appointments`;

  getAll(filters: {
    date?: string;
    doctorId?: number | null;
    status?: AppointmentStatus | '';
    query?: string;
    page?: number;
    size?: number;
  }): Observable<Page<Appointment>> {
    let params = new HttpParams()
      .set('page', filters.page ?? 0)
      .set('size', filters.size ?? 10);

    if (filters.date) params = params.set('date', filters.date);
    if (filters.doctorId) params = params.set('doctorId', filters.doctorId);
    if (filters.status) params = params.set('status', filters.status);
    if (filters.query) params = params.set('query', filters.query);

    return this.http.get<Page<Appointment>>(this.url, { params });
  }

  getToday(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.url}/today`);
  }

  getById(id: number): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.url}/${id}`);
  }

  getByDoctor(doctorId: number): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.url}/doctor/${doctorId}`);
  }

  book(req: AppointmentRequest): Observable<Appointment> {
    return this.http.post<Appointment>(this.url, req);
  }

  updateStatus(id: number, status: AppointmentStatus): Observable<Appointment> {
    return this.http.patch<Appointment>(`${this.url}/${id}/status`, { status });
  }

  startConsultation(id: number): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.url}/${id}/start-consultation`, {});
  }
}
