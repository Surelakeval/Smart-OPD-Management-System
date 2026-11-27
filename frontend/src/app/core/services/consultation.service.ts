import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Consultation, ConsultationRequest } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class ConsultationService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/consultations`;

  getAll(): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(this.url);
  }

  getById(id: number): Observable<Consultation> {
    return this.http.get<Consultation>(`${this.url}/${id}`);
  }

  getByAppointment(appointmentId: number): Observable<Consultation> {
    return this.http.get<Consultation>(`${this.url}/appointment/${appointmentId}`);
  }

  getByPatient(patientId: number): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(`${this.url}/patient/${patientId}`);
  }

  create(req: ConsultationRequest): Observable<Consultation> {
    return this.http.post<Consultation>(this.url, req);
  }
}
