import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConsultationFormComponent } from './consultation-form.component';

describe('ConsultationFormComponent Validation', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultationFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
  });

  it('should require symptoms and at least 2 vitals', () => {
    const fixture = TestBed.createComponent(ConsultationFormComponent);
    const comp = fixture.componentInstance;

    expect(comp.form.valid).toBe(false);
    expect(comp.vitalsCount()).toBe(0);

    comp.form.patchValue({
      symptoms: 'Fever and headache',
      bloodPressure: '120/80'
    });
    expect(comp.form.valid).toBe(true);
    expect(comp.vitalsCount()).toBe(1);

    comp.form.patchValue({ temperature: 37.5 });
    expect(comp.vitalsCount()).toBe(2);

    // Invalid BP format
    comp.form.patchValue({ bloodPressure: 'invalid' });
    expect(comp.form.get('bloodPressure')?.valid).toBe(false);
  });
});
