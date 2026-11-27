import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AppointmentService } from '../../core/services/appointment.service';
import { ConsultationService } from '../../core/services/consultation.service';
import { ToastService } from '../../core/services/toast.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { Appointment, Consultation } from '../../shared/models/models';

@Component({
  selector: 'app-consultation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="mb-3">
      <a routerLink="/doctor-panel" class="btn btn-sm btn-light border">
        <i class="bi bi-arrow-left me-1"></i> Back to Doctor Panel
      </a>
    </div>

    @if (loading()) {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    } @else if (appointment()) {
      <!-- Read-only Appointment & Patient Header -->
      <div class="card-opd p-3 mb-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <div class="d-flex align-items-center gap-2 mb-1">
              <span class="badge bg-primary">Token #{{ appointment()!.tokenNumber }}</span>
              <span class="fw-semibold text-muted">{{ appointment()!.appointmentCode }}</span>
              <app-status-badge [status]="appointment()!.status" />
            </div>
            <h5 class="fw-bold mb-0">{{ appointment()!.patient.name }}</h5>
            <small class="text-muted">
              {{ appointment()!.patient.patientCode }} • {{ appointment()!.patient.age }}y / {{ appointment()!.patient.gender }} •
              {{ appointment()!.patient.phone }}
            </small>
          </div>
          <div class="text-md-end">
            <div class="fw-semibold">{{ appointment()!.doctor.name }}</div>
            <small class="text-muted">{{ appointment()!.doctor.specialization }} • {{ appointment()!.appointmentDate }}</small>
          </div>
        </div>
      </div>

      @if (savedConsultation()) {
        <!-- Post-submit Summary with Book Follow-up -->
        <div class="card-opd p-4 border-success">
          <div class="d-flex align-items-center gap-2 text-success mb-3">
            <i class="bi bi-check-circle-fill fs-4"></i>
            <h5 class="mb-0 fw-bold">Consultation Completed ({{ savedConsultation()!.consultationCode }})</h5>
          </div>
          <div class="row g-3 mb-3">
            <div class="col-md-6"><strong>Symptoms:</strong> {{ savedConsultation()!.symptoms }}</div>
            <div class="col-md-6"><strong>Diagnosis:</strong> {{ savedConsultation()!.diagnosis || 'N/A' }}</div>
            <div class="col-12"><strong>Prescription:</strong> {{ savedConsultation()!.prescription || 'N/A' }}</div>
            @if (savedConsultation()!.followUpDate) {
              <div class="col-12"><strong>Follow-up Date:</strong> {{ savedConsultation()!.followUpDate }}</div>
            }
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button class="btn btn-primary" (click)="bookFollowUp()">
              <i class="bi bi-calendar-plus me-1"></i> Book Follow-up
            </button>
            <a routerLink="/doctor-panel" class="btn btn-outline-secondary">Back to Queue</a>
            <a routerLink="/consultations" class="btn btn-light border">All Consultations</a>
          </div>
        </div>
      } @else {
        <div class="row g-4">
          <!-- Main Consultation Form -->
          <div class="col-lg-8">
            <div class="card-opd p-4">
              <h6 class="fw-semibold mb-3">Clinical Vitals & Notes</h6>

              <form [formGroup]="form" (ngSubmit)="submit()">
                <div class="alert py-2 small mb-3"
                     [ngClass]="vitalsCount() >= 2 ? 'alert-success' : 'alert-warning'">
                  <i class="bi me-1" [ngClass]="vitalsCount() >= 2 ? 'bi-check-circle' : 'bi-info-circle'"></i>
                  Vitals entered: <strong>{{ vitalsCount() }} / 4</strong> (at least 2 vitals required)
                </div>

                <div class="row g-3 mb-3">
                  <div class="col-sm-6 col-md-3">
                    <label class="form-label small fw-medium">Blood Pressure</label>
                    <input type="text" class="form-control" formControlName="bloodPressure"
                           placeholder="120/80" [class.is-invalid]="isInvalid('bloodPressure')">
                    @if (isInvalid('bloodPressure')) {
                      <div class="invalid-feedback">Format: 120/80</div>
                    }
                  </div>
                  <div class="col-sm-6 col-md-3">
                    <label class="form-label small fw-medium">Temp (°C)</label>
                    <input type="number" step="0.1" class="form-control" formControlName="temperature"
                           placeholder="37.0" [class.is-invalid]="isInvalid('temperature')">
                    @if (isInvalid('temperature')) {
                      <div class="invalid-feedback">30–45 °C</div>
                    }
                  </div>
                  <div class="col-sm-6 col-md-3">
                    <label class="form-label small fw-medium">Pulse (bpm)</label>
                    <input type="number" class="form-control" formControlName="pulseRate"
                           placeholder="72" [class.is-invalid]="isInvalid('pulseRate')">
                    @if (isInvalid('pulseRate')) {
                      <div class="invalid-feedback">30–220 bpm</div>
                    }
                  </div>
                  <div class="col-sm-6 col-md-3">
                    <label class="form-label small fw-medium">Weight (kg)</label>
                    <input type="number" step="0.1" class="form-control" formControlName="weight"
                           placeholder="65.0" [class.is-invalid]="isInvalid('weight')">
                    @if (isInvalid('weight')) {
                      <div class="invalid-feedback">1–300 kg</div>
                    }
                  </div>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-medium">Symptoms *</label>
                  <textarea class="form-control" rows="2" formControlName="symptoms"
                            [class.is-invalid]="isInvalid('symptoms')" placeholder="Patient reported symptoms..."></textarea>
                  @if (isInvalid('symptoms')) {
                    <div class="invalid-feedback">Symptoms are required.</div>
                  }
                </div>

                <div class="mb-3">
                  <label class="form-label fw-medium">Examination Notes</label>
                  <textarea class="form-control" rows="2" formControlName="examinationNotes"></textarea>
                </div>

                <div class="row g-3 mb-3">
                  <div class="col-md-6">
                    <label class="form-label fw-medium">Diagnosis</label>
                    <input type="text" class="form-control" formControlName="diagnosis">
                  </div>
                  <div class="col-md-6">
                    <label class="form-label fw-medium">Follow-up Date</label>
                    <input type="date" class="form-control" formControlName="followUpDate" [min]="todayStr">
                  </div>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-medium">Prescription</label>
                  <textarea class="form-control" rows="3" formControlName="prescription"
                            placeholder="Medications, dosage, duration..."></textarea>
                </div>

                <div class="mb-4">
                  <label class="form-label fw-medium">Doctor's Notes</label>
                  <textarea class="form-control" rows="2" formControlName="doctorNotes"></textarea>
                </div>

                <div class="d-flex justify-content-end gap-2">
                  <a routerLink="/doctor-panel" class="btn btn-light border">Cancel</a>
                  <button type="submit" class="btn btn-primary"
                          [disabled]="form.invalid || vitalsCount() < 2 || saving()">
                    {{ saving() ? 'Submitting...' : 'Complete Consultation' }}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <!-- Side Panel: Previous Consultations -->
          <div class="col-lg-4">
            <div class="card-opd p-3">
              <h6 class="fw-semibold mb-3">Previous Consultations ({{ history().length }})</h6>
              @if (history().length === 0) {
                <p class="text-muted small mb-0">No previous consultations for this patient.</p>
              } @else {
                <div class="d-flex flex-column gap-2" style="max-height: 550px; overflow-y: auto;">
                  @for (h of history(); track h.id) {
                    <div class="border rounded-3 p-2 bg-light small">
                      <div class="d-flex justify-content-between fw-semibold">
                        <span>{{ h.consultationCode }}</span>
                        <span class="text-muted">{{ h.createdAt | date:'mediumDate' }}</span>
                      </div>
                      <div class="text-muted">{{ h.appointment.doctor.name }}</div>
                      <div class="mt-1"><strong>Dx:</strong> {{ h.diagnosis || 'N/A' }}</div>
                      <div><strong>Rx:</strong> {{ h.prescription || 'N/A' }}</div>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      }
    }
  `
})
export class ConsultationFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private apptService = inject(AppointmentService);
  private consultService = inject(ConsultationService);
  private toastService = inject(ToastService);

  todayStr = new Date().toISOString().split('T')[0];

  appointment = signal<Appointment | null>(null);
  history = signal<Consultation[]>([]);
  savedConsultation = signal<Consultation | null>(null);
  loading = signal(true);
  saving = signal(false);

  form = this.fb.group({
    bloodPressure: ['', [Validators.pattern(/^\d{2,3}\/\d{2,3}$/)]],
    temperature: [null as number | null, [Validators.min(30), Validators.max(45)]],
    pulseRate: [null as number | null, [Validators.min(30), Validators.max(220)]],
    weight: [null as number | null, [Validators.min(1), Validators.max(300)]],
    symptoms: ['', Validators.required],
    examinationNotes: [''],
    diagnosis: [''],
    prescription: [''],
    doctorNotes: [''],
    followUpDate: ['']
  });

  ngOnInit(): void {
    const apptId = Number(this.route.snapshot.paramMap.get('appointmentId'));
    this.apptService.getById(apptId).subscribe({
      next: (appt) => {
        this.appointment.set(appt);
        this.consultService.getByPatient(appt.patient.id).subscribe((list) => this.history.set(list));
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  vitalsCount(): number {
    const v = this.form.value;
    let count = 0;
    if (v.bloodPressure && v.bloodPressure.trim() !== '') count++;
    if (v.temperature !== null && v.temperature !== undefined && String(v.temperature) !== '') count++;
    if (v.pulseRate !== null && v.pulseRate !== undefined && String(v.pulseRate) !== '') count++;
    if (v.weight !== null && v.weight !== undefined && String(v.weight) !== '') count++;
    return count;
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  submit(): void {
    if (this.form.invalid || this.vitalsCount() < 2 || !this.appointment()) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const v = this.form.value;
    this.consultService.create({
      appointmentId: this.appointment()!.id,
      bloodPressure: v.bloodPressure || undefined,
      temperature: v.temperature ? Number(v.temperature) : undefined,
      pulseRate: v.pulseRate ? Number(v.pulseRate) : undefined,
      weight: v.weight ? Number(v.weight) : undefined,
      symptoms: v.symptoms!,
      examinationNotes: v.examinationNotes || undefined,
      diagnosis: v.diagnosis || undefined,
      prescription: v.prescription || undefined,
      doctorNotes: v.doctorNotes || undefined,
      followUpDate: v.followUpDate || undefined
    }).subscribe({
      next: (res) => {
        this.toastService.success('Consultation completed and saved.');
        this.savedConsultation.set(res);
        this.saving.set(false);
      },
      error: () => this.saving.set(false)
    });
  }

  bookFollowUp(): void {
    const appt = this.appointment();
    if (!appt) return;
    this.router.navigate(['/appointments'], {
      queryParams: {
        patientId: appt.patient.id,
        doctorId: appt.doctor.id,
        book: true
      }
    });
  }
}
