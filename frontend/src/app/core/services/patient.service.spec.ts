import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { PatientService } from './patient.service';

describe('PatientService', () => {
  let service: PatientService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), PatientService]
    });
    service = TestBed.inject(PatientService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch paginated patients', () => {
    const mockPage = { content: [], totalElements: 0, totalPages: 0, size: 10, number: 0, first: true, last: true };

    service.getAll(0, 10).subscribe((res) => {
      expect(res.totalElements).toBe(0);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/patients?page=0&size=10&sort=createdAt`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPage);
  });

  it('should search patients by query', () => {
    service.search('Ravi', 0, 10).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/patients/search?query=Ravi&page=0&size=10`);
    expect(req.request.method).toBe('GET');
    req.flush({ content: [] });
  });

  it('should create a patient', () => {
    const payload = { name: 'Ravi Kumar', gender: 'MALE' as const, age: 35, phone: '9876543210' };
    service.create(payload).subscribe((res) => {
      expect(res.name).toBe('Ravi Kumar');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/patients`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ id: 1, patientCode: 'P-0001', ...payload });
  });
});
