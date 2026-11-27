import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Doctor, DoctorRequest, Slot } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class DoctorService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/doctors`;

  getAll(): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(this.url);
  }

  getAvailable(): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(`${this.url}/available`);
  }

  getById(id: number): Observable<Doctor> {
    return this.http.get<Doctor>(`${this.url}/${id}`);
  }

  create(req: DoctorRequest): Observable<Doctor> {
    return this.http.post<Doctor>(this.url, req);
  }

  update(id: number, req: DoctorRequest): Observable<Doctor> {
    return this.http.put<Doctor>(`${this.url}/${id}`, req);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  toggleAvailability(id: number, available: boolean): Observable<Doctor> {
    return this.http.patch<Doctor>(`${this.url}/${id}/availability`, { available });
  }

  getSlots(id: number, date: string): Observable<Slot[]> {
    const params = new HttpParams().set('date', date);
    return this.http.get<Slot[]>(`${this.url}/${id}/slots`, { params });
  }
}
