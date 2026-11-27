import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { DashboardService } from '../../core/services/dashboard.service';
import { NotificationService } from '../../core/services/notification.service';
import { ToastService } from '../../core/services/toast.service';
import { DashboardStats, NotificationItem } from '../../shared/models/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (loading()) {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    } @else if (stats()) {
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="card-opd p-3">
            <div class="small text-muted">Total Registrations</div>
            <div class="fs-3 fw-bold">{{ stats()!.totalPatients }}</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card-opd p-3">
            <div class="small text-muted">Today's Appointments</div>
            <div class="fs-3 fw-bold">{{ stats()!.todayAppointments }}</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card-opd p-3">
            <div class="small text-muted">Completed Consultations</div>
            <div class="fs-3 fw-bold text-success">{{ stats()!.completedConsultationsToday }}</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card-opd p-3">
            <div class="small text-muted">Pending Appointments</div>
            <div class="fs-3 fw-bold text-warning">{{ stats()!.pendingAppointments }}</div>
          </div>
        </div>
      </div>

      <div class="row g-4 mb-4">
        <div class="col-lg-6">
          <div class="card-opd p-3 h-100">
            <h6 class="fw-semibold mb-3">Doctor-wise Appointments Today</h6>
            @if (stats()!.doctorWiseStats.length === 0) {
              <p class="text-muted small mb-0">No appointments today.</p>
            } @else {
              <table class="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th class="text-end">Appointments Today</th>
                  </tr>
                </thead>
                <tbody>
                  @for (d of stats()!.doctorWiseStats; track d.doctorId) {
                    <tr>
                      <td class="fw-medium">{{ d.doctorName }}</td>
                      <td class="text-end fw-bold">{{ d.appointmentCount }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            }
          </div>
        </div>

        <div class="col-lg-6">
          <div class="card-opd p-3 h-100">
            <h6 class="fw-semibold mb-3">Appointment Status Summary</h6>
            <table class="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Status</th>
                  <th class="text-end">Count</th>
                </tr>
              </thead>
              <tbody>
                @for (entry of statusEntries(); track entry[0]) {
                  <tr>
                    <td>{{ entry[0].replace('_', ' ') }}</td>
                    <td class="text-end fw-bold">{{ entry[1] }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Reminder & Notification Log -->
      <div class="card-opd p-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h6 class="fw-semibold mb-0">Appointment Reminders Log</h6>
          <button class="btn btn-sm btn-primary" (click)="sendReminders()">
            <i class="bi bi-bell me-1"></i> Trigger Tomorrow's Reminders
          </button>
        </div>
        @if (notifications().length === 0) {
          <p class="text-muted small mb-0">No reminders sent yet.</p>
        } @else {
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Appointment</th>
                  <th>Patient</th>
                  <th>Channel</th>
                  <th>Message</th>
                  <th>Sent At</th>
                </tr>
              </thead>
              <tbody>
                @for (n of notifications(); track n.id) {
                  <tr>
                    <td class="fw-medium">{{ n.appointmentCode }}</td>
                    <td>{{ n.patientName }}</td>
                    <td><span class="badge bg-light text-dark border">{{ n.channel }}</span></td>
                    <td class="small">{{ n.message }}</td>
                    <td class="small text-muted">{{ n.sentAt | date:'short' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    }
  `
})
export class ReportsComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private notifService = inject(NotificationService);
  private toastService = inject(ToastService);

  stats = signal<DashboardStats | null>(null);
  notifications = signal<NotificationItem[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    forkJoin({
      stats: this.dashboardService.getStats(),
      notifications: this.notifService.getAll()
    }).subscribe({
      next: (res) => {
        this.stats.set(res.stats);
        this.notifications.set(res.notifications);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  statusEntries(): [string, number][] {
    const s = this.stats();
    return s ? Object.entries(s.appointmentStatusCounts) : [];
  }

  sendReminders(): void {
    this.notifService.sendReminders().subscribe({
      next: (res) => {
        this.toastService.success(`${res.count} reminder(s) sent.`);
        this.notifService.getAll().subscribe((list) => this.notifications.set(list));
      }
    });
  }
}
