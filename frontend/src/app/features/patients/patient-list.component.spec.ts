import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PatientListComponent } from './patient-list.component';

describe('PatientListComponent Form Validation', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientListComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
  });

  it('should invalidate empty form and validate valid patient inputs', () => {
    const fixture = TestBed.createComponent(PatientListComponent);
    const comp = fixture.componentInstance;

    expect(comp.form.valid).toBe(false);

    comp.form.patchValue({
      name: 'Ravi Kumar',
      gender: 'MALE',
      age: 35,
      phone: '9876543210'
    });
    expect(comp.form.valid).toBe(true);

    // Invalid Indian mobile (starts with 1)
    comp.form.patchValue({ phone: '1234567890' });
    expect(comp.form.get('phone')?.valid).toBe(false);

    // Invalid age (> 120)
    comp.form.patchValue({ phone: '9876543210', age: 150 });
    expect(comp.form.get('age')?.valid).toBe(false);
  });
});
