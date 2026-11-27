import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PatientService } from '../../core/services/patient.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { Appointment, Consultation, Patient } from '../../shared/models/models';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="mb-3">
      <a routerLink="/patients" class="btn btn-sm btn-light border">
        <i class="bi bi-arrow-left me-1"></i> Back to Patients
      </a>
    </div>

    @if (loading()) {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    } @else if (patient()) {
      <div class="card-opd p-4 mb-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-primary-subtle text-primary mb-1">{{ patient()!.patientCode }}</span>
            <h4 class="fw-bold mb-1">{{ patient()!.name }}</h4>
            <div class="text-muted">
              {{ patient()!.age }} years • {{ patient()!.gender }} • <i class="bi bi-telephone me-1"></i>{{ patient()!.phone }}
            </div>
          </div>
          <a routerLink="/appointments" [queryParams]="{patientId: patient()!.id, book: true}" class="btn btn-primary">
            <i class="bi bi-calendar-plus me-1"></i> Book Appointment
          </a>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-lg-6">
          <div class="card-opd p-3 h-100">
            <h6 class="fw-semibold mb-3">Appointment History ({{ appointments().length }})</h6>
            @if (appointments().length === 0) {
              <p class="text-muted small mb-0">No appointments yet.</p>
            } @else {
              <div class="table-responsive">
                <table class="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Date</th>
                      <th>Doctor</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (a of appointments(); track a.id) {
                      <tr>
                        <td class="fw-medium">{{ a.appointmentCode }}</td>
                        <td>{{ a.appointmentDate }} {{ a.appointmentTime.slice(0, 5) }}</td>
                        <td>{{ a.doctor.name }}</td>
                        <td><app-status-badge [status]="a.status" /></td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        </div>

        <div class="col-lg-6">
          <div class="card-opd p-3 h-100">
            <h6 class="fw-semibold mb-3">Completed Consultations ({{ consultations().length }})</h6>
            @if (consultations().length === 0) {
              <p class="text-muted small mb-0">No consultations recorded yet.</p>
            } @else {
              <div class="d-flex flex-column gap-2">
                @for (c of consultations(); track c.id) {
                  <div class="border rounded-3 p-3 bg-light">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <span class="fw-semibold text-primary">{{ c.consultationCode }} — {{ c.appointment.doctor.name }}</span>
                      <small class="text-muted">{{ c.createdAt | date:'mediumDate' }}</small>
                    </div>
                    <div class="small mb-1"><strong>Diagnosis:</strong> {{ c.diagnosis || 'N/A' }}</div>
                    <div class="small mb-1"><strong>Symptoms:</strong> {{ c.symptoms }}</div>
                    @if (c.prescription) {
                      <div class="small mb-1"><strong>Rx:</strong> {{ c.prescription }}</div>
                    }
                    <div class="d-flex flex-wrap gap-2 mt-2">
                      @if (c.bloodPressure) { <span class="badge bg-white text-dark border">BP: {{ c.bloodPressure }}</span> }
                      @if (c.temperature) { <span class="badge bg-white text-dark border">Temp: {{ c.temperature }}°C</span> }
                      @if (c.pulseRate) { <span class="badge bg-white text-dark border">Pulse: {{ c.pulseRate }} bpm</span> }
                      @if (c.weight) { <span class="badge bg-white text-dark border">Weight: {{ c.weight }} kg</span> }
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </div>
    }
  `
})
export class PatientDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private patientService = inject(PatientService);

  patient = signal<Patient | null>(null);
  appointments = signal<Appointment[]>([]);
  consultations = signal<Consultation[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    forkJoin({
      patient: this.patientService.getById(id),
      appointments: this.patientService.getAppointments(id),
      consultations: this.patientService.getConsultations(id)
    }).subscribe({
      next: (res) => {
        this.patient.set(res.patient);
        this.appointments.set(res.appointments);
        this.consultations.set(res.consultations);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
