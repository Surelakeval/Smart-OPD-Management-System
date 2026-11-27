import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ConsultationService } from '../../core/services/consultation.service';
import { Consultation } from '../../shared/models/models';

@Component({
  selector: 'app-consultation-history',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <div class="input-group" style="max-width: 360px;">
        <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
        <input type="text" class="form-control" placeholder="Search patient, doctor, diagnosis..."
               [ngModel]="searchText()" (ngModelChange)="searchText.set($event)">
        @if (searchText()) {
          <button class="btn btn-outline-secondary" (click)="searchText.set('')"><i class="bi bi-x-lg"></i></button>
        }
      </div>
    </div>

    <div class="card-opd p-3">
      @if (loading()) {
        <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
      } @else if (filtered().length === 0) {
        <div class="text-center py-5 text-muted">No consultations found.</div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Code</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Diagnosis</th>
                <th>Follow-up</th>
                <th class="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              @for (c of filtered(); track c.id) {
                <tr>
                  <td class="fw-semibold">{{ c.consultationCode }}</td>
                  <td>
                    <a [routerLink]="['/patients', c.appointment.patient.id]" class="text-decoration-none fw-medium">
                      {{ c.appointment.patient.name }}
                    </a>
                    <div class="small text-muted">{{ c.appointment.patient.patientCode }}</div>
                  </td>
                  <td>{{ c.appointment.doctor.name }}</td>
                  <td>{{ c.createdAt | date:'mediumDate' }}</td>
                  <td>{{ c.diagnosis || '—' }}</td>
                  <td>{{ c.followUpDate || '—' }}</td>
                  <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary" (click)="selected.set(c)">
                      View Summary
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (selected()) {
      <div class="modal fade show d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.45);">
        <div class="modal-dialog modal-lg modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header border-bottom">
              <h5 class="modal-title fw-semibold">
                Consultation {{ selected()!.consultationCode }}
              </h5>
              <button type="button" class="btn-close" (click)="selected.set(null)"></button>
            </div>
            <div class="modal-body">
              <div class="row g-3 mb-3 pb-3 border-bottom">
                <div class="col-md-6">
                  <div class="small text-muted">Patient</div>
                  <div class="fw-semibold">{{ selected()!.appointment.patient.name }} ({{ selected()!.appointment.patient.patientCode }})</div>
                </div>
                <div class="col-md-6">
                  <div class="small text-muted">Doctor</div>
                  <div class="fw-semibold">{{ selected()!.appointment.doctor.name }}</div>
                </div>
              </div>

              <div class="d-flex flex-wrap gap-2 mb-3">
                @if (selected()!.bloodPressure) { <span class="badge bg-light text-dark border p-2">BP: {{ selected()!.bloodPressure }}</span> }
                @if (selected()!.temperature) { <span class="badge bg-light text-dark border p-2">Temp: {{ selected()!.temperature }}°C</span> }
                @if (selected()!.pulseRate) { <span class="badge bg-light text-dark border p-2">Pulse: {{ selected()!.pulseRate }} bpm</span> }
                @if (selected()!.weight) { <span class="badge bg-light text-dark border p-2">Weight: {{ selected()!.weight }} kg</span> }
              </div>

              <div class="mb-2"><strong>Symptoms:</strong> {{ selected()!.symptoms }}</div>
              @if (selected()!.examinationNotes) {
                <div class="mb-2"><strong>Examination:</strong> {{ selected()!.examinationNotes }}</div>
              }
              <div class="mb-2"><strong>Diagnosis:</strong> {{ selected()!.diagnosis || 'N/A' }}</div>
              <div class="mb-2"><strong>Prescription:</strong> {{ selected()!.prescription || 'N/A' }}</div>
              @if (selected()!.doctorNotes) {
                <div class="mb-2"><strong>Doctor Notes:</strong> {{ selected()!.doctorNotes }}</div>
              }
              @if (selected()!.followUpDate) {
                <div class="mb-0"><strong>Follow-up Date:</strong> {{ selected()!.followUpDate }}</div>
              }
            </div>
            <div class="modal-footer border-top">
              <button class="btn btn-primary" (click)="bookFollowUp(selected()!)">
                <i class="bi bi-calendar-plus me-1"></i> Book Follow-up
              </button>
              <button class="btn btn-light border" (click)="selected.set(null)">Close</button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ConsultationHistoryComponent implements OnInit {
  private consultService = inject(ConsultationService);
  private router = inject(Router);

  consultations = signal<Consultation[]>([]);
  loading = signal(true);
  searchText = signal('');
  selected = signal<Consultation | null>(null);

  filtered = computed(() => {
    const q = this.searchText().trim().toLowerCase();
    if (!q) return this.consultations();
    return this.consultations().filter((c) =>
      c.consultationCode.toLowerCase().includes(q) ||
      c.appointment.patient.name.toLowerCase().includes(q) ||
      c.appointment.doctor.name.toLowerCase().includes(q) ||
      (c.diagnosis || '').toLowerCase().includes(q)
    );
  });

  ngOnInit(): void {
    this.consultService.getAll().subscribe({
      next: (list) => {
        this.consultations.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  bookFollowUp(c: Consultation): void {
    this.selected.set(null);
    this.router.navigate(['/appointments'], {
      queryParams: {
        patientId: c.appointment.patient.id,
        doctorId: c.appointment.doctor.id,
        book: true
      }
    });
  }
}
