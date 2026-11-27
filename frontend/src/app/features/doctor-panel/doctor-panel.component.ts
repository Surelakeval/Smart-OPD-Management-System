import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AppointmentService } from '../../core/services/appointment.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { DoctorService } from '../../core/services/doctor.service';
import { ToastService } from '../../core/services/toast.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { Doctor, QueueItem } from '../../shared/models/models';

@Component({
  selector: 'app-doctor-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, StatusBadgeComponent],
  template: `
    <div class="card-opd p-3 mb-4">
      <div class="row g-3 align-items-center">
        <div class="col-md-5">
          <label class="form-label small fw-semibold text-muted mb-1">Select Doctor</label>
          <select class="form-select" [(ngModel)]="selectedDoctorId" (change)="loadQueue()">
            @for (d of doctors(); track d.id) {
              <option [ngValue]="d.id">{{ d.name }} — {{ d.specialization }}</option>
            }
          </select>
        </div>
        <div class="col-md-7 d-flex justify-content-md-end gap-2 mt-md-4">
          <button class="btn btn-light border" (click)="loadQueue()">
            <i class="bi bi-arrow-clockwise me-1"></i> Refresh
          </button>
          <button class="btn btn-primary" (click)="callNext()" [disabled]="!hasNextCheckedIn()">
            <i class="bi bi-megaphone me-1"></i> Call Next
          </button>
        </div>
      </div>
    </div>

    @if (loading()) {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    } @else if (queue().length === 0) {
      <div class="card-opd p-5 text-center text-muted">
        <i class="bi bi-clipboard2-pulse fs-1 d-block mb-2"></i>
        No appointments in today's queue for this doctor.
      </div>
    } @else {
      <div class="row g-3">
        @for (item of queue(); track item.appointmentId) {
          <div class="col-md-6 col-xl-4">
            <div class="card-opd p-3 h-100 d-flex flex-column justify-content-between"
                 [class.border-primary]="item.status === 'IN_PROGRESS'">
              <div>
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="badge bg-primary fs-6">Token #{{ item.tokenNumber }}</span>
                  <app-status-badge [status]="item.status" />
                </div>
                <h5 class="fw-bold mb-1">{{ item.patientName }}</h5>
                <div class="small text-muted mb-2">
                  {{ item.patientCode }} • Age {{ item.patientAge }} • Slot {{ item.appointmentTime.slice(0, 5) }}
                </div>
                @if (item.reason) {
                  <p class="small text-secondary mb-3">
                    <strong>Reason:</strong> {{ item.reason }}
                  </p>
                }
              </div>

              <div class="d-flex gap-2 pt-2 border-top">
                @if (item.status === 'BOOKED') {
                  <button class="btn btn-sm btn-outline-warning flex-grow-1" (click)="checkIn(item)">
                    Check In
                  </button>
                }
                @if (item.status === 'CHECKED_IN' || item.status === 'IN_PROGRESS') {
                  <button class="btn btn-sm btn-primary flex-grow-1" (click)="startConsultation(item)">
                    {{ item.status === 'IN_PROGRESS' ? 'Resume Consultation' : 'Start Consultation' }}
                  </button>
                }
              </div>
            </div>
          </div>
        }
      </div>
    }
  `
})
export class DoctorPanelComponent implements OnInit {
  private doctorService = inject(DoctorService);
  private dashboardService = inject(DashboardService);
  private apptService = inject(AppointmentService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  doctors = signal<Doctor[]>([]);
  selectedDoctorId: number | null = null;
  queue = signal<QueueItem[]>([]);
  loading = signal(false);

  ngOnInit(): void {
    this.doctorService.getAll().subscribe((list) => {
      this.doctors.set(list);
      if (list.length > 0) {
        this.selectedDoctorId = list[0].id;
        this.loadQueue();
      }
    });
  }

  loadQueue(): void {
    if (!this.selectedDoctorId) return;
    this.loading.set(true);
    this.dashboardService.getDoctorQueue(this.selectedDoctorId).subscribe({
      next: (items) => {
        this.queue.set(items);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  hasNextCheckedIn(): boolean {
    return this.queue().some((q) => q.status === 'CHECKED_IN');
  }

  callNext(): void {
    const next = this.queue().find((q) => q.status === 'CHECKED_IN');
    if (next) {
      this.startConsultation(next);
    }
  }

  checkIn(item: QueueItem): void {
    this.apptService.updateStatus(item.appointmentId, 'CHECKED_IN').subscribe({
      next: () => {
        this.toastService.success(`Checked in Token #${item.tokenNumber}`);
        this.loadQueue();
      }
    });
  }

  startConsultation(item: QueueItem): void {
    this.apptService.startConsultation(item.appointmentId).subscribe({
      next: () => {
        this.router.navigate(['/consultations/new', item.appointmentId]);
      }
    });
  }
}
