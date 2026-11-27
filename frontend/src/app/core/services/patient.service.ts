import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Appointment, Consultation, Page, Patient, PatientRequest } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/patients`;

  getAll(page = 0, size = 10, sort = 'createdAt'): Observable<Page<Patient>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', sort);
    return this.http.get<Page<Patient>>(this.url, { params });
  }

  search(query: string, page = 0, size = 10): Observable<Page<Patient>> {
    const params = new HttpParams()
      .set('query', query)
      .set('page', page)
      .set('size', size);
    return this.http.get<Page<Patient>>(`${this.url}/search`, { params });
  }

  getById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.url}/${id}`);
  }

  create(req: PatientRequest): Observable<Patient> {
    return this.http.post<Patient>(this.url, req);
  }

  update(id: number, req: PatientRequest): Observable<Patient> {
    return this.http.put<Patient>(`${this.url}/${id}`, req);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  getAppointments(id: number): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.url}/${id}/appointments`);
  }

  getConsultations(id: number): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(`${this.url}/${id}/consultations`);
  }
}
