import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AppointmentService } from './appointment.service';

describe('AppointmentService', () => {
  let service: AppointmentService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), AppointmentService]
    });
    service = TestBed.inject(AppointmentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch today appointments', () => {
    service.getToday().subscribe((list) => {
      expect(list.length).toBe(0);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/appointments/today`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('should book an appointment', () => {
    const payload = {
      patientId: 1,
      doctorId: 2,
      appointmentDate: '2026-12-01',
      appointmentTime: '09:30',
      walkIn: false
    };

    service.book(payload).subscribe((res) => {
      expect(res.tokenNumber).toBe(1);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/appointments`);
    expect(req.request.method).toBe('POST');
    req.flush({ id: 1, tokenNumber: 1 });
  });

  it('should update appointment status', () => {
    service.updateStatus(10, 'CHECKED_IN').subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/appointments/10/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'CHECKED_IN' });
    req.flush({ id: 10, status: 'CHECKED_IN' });
  });
});
