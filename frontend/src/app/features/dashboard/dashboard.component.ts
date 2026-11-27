import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardStats } from '../../shared/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent],
  template: `
    @if (error()) {
      <div class="alert alert-danger d-flex align-items-center justify-content-between">
        <span><i class="bi bi-exclamation-circle me-2"></i>{{ error() }}</span>
        <button class="btn btn-sm btn-outline-danger" (click)="loadStats()">Retry</button>
      </div>
    }

    @if (loading()) {
      <div class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="text-muted mt-2 mb-0">Loading dashboard...</p>
      </div>
    } @else if (stats()) {
      <!-- KPI Cards -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4 col-xl">
          <div class="card-opd p-3 h-100">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Total Patients</div>
                <div class="fs-3 fw-bold mt-1">{{ stats()!.totalPatients }}</div>
              </div>
              <span class="badge bg-primary-subtle text-primary p-2 rounded-3">
                <i class="bi bi-people fs-5"></i>
              </span>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl">
          <div class="card-opd p-3 h-100">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Today's Appointments</div>
                <div class="fs-3 fw-bold mt-1">{{ stats()!.todayAppointments }}</div>
              </div>
              <span class="badge bg-info-subtle text-info p-2 rounded-3">
                <i class="bi bi-calendar-check fs-5"></i>
              </span>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl">
          <div class="card-opd p-3 h-100">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Completed Today</div>
                <div class="fs-3 fw-bold text-success mt-1">{{ stats()!.completedConsultationsToday }}</div>
              </div>
              <span class="badge bg-success-subtle text-success p-2 rounded-3">
                <i class="bi bi-check2-circle fs-5"></i>
              </span>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-6 col-xl">
          <div class="card-opd p-3 h-100">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Pending Queue</div>
                <div class="fs-3 fw-bold text-warning mt-1">{{ stats()!.pendingAppointments }}</div>
              </div>
              <span class="badge bg-warning-subtle text-warning p-2 rounded-3">
                <i class="bi bi-hourglass-split fs-5"></i>
              </span>
            </div>
          </div>
        </div>
        <div class="col-12 col-md-6 col-xl">
          <div class="card-opd p-3 h-100">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Total Doctors</div>
                <div class="fs-3 fw-bold text-teal-opd mt-1">{{ stats()!.totalDoctors }}</div>
              </div>
              <span class="badge bg-secondary-subtle text-secondary p-2 rounded-3">
                <i class="bi bi-person-badge fs-5"></i>
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="row g-3 mb-4">
        <div class="col-lg-5">
          <div class="card-opd p-3 h-100">
            <h6 class="fw-semibold mb-3">Appointment Status Breakdown</h6>
            <div style="height: 260px; position: relative;">
              <canvas #statusChartCanvas></canvas>
            </div>
          </div>
        </div>
        <div class="col-lg-7">
          <div class="card-opd p-3 h-100">
            <h6 class="fw-semibold mb-3">Today's Doctor-wise Appointments</h6>
            <div style="height: 260px; position: relative;">
              <canvas #doctorChartCanvas></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- Tables Row -->
      <div class="row g-3">
        <div class="col-lg-7">
          <div class="card-opd p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-semibold mb-0">Recent Appointments</h6>
              <a routerLink="/appointments" class="btn btn-sm btn-outline-primary">View All</a>
            </div>
            @if (stats()!.recentAppointments.length === 0) {
              <p class="text-muted small mb-0">No appointments recorded.</p>
            } @else {
              <div class="table-responsive">
                <table class="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (a of stats()!.recentAppointments; track a.id) {
                      <tr>
                        <td><span class="fw-bold">#{{ a.tokenNumber }}</span></td>
                        <td>{{ a.patient.name }}</td>
                        <td>{{ a.doctor.name }}</td>
                        <td>{{ a.appointmentDate }} {{ a.appointmentTime.slice(0, 5) }}</td>
                        <td><app-status-badge [status]="a.status" /></td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        </div>

        <div class="col-lg-5">
          <div class="card-opd p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-semibold mb-0">Recent Registrations</h6>
              <a routerLink="/patients" class="btn btn-sm btn-outline-primary">View All</a>
            </div>
            @if (stats()!.recentPatients.length === 0) {
              <p class="text-muted small mb-0">No patients registered.</p>
            } @else {
              <div class="table-responsive">
                <table class="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Name</th>
                      <th>Age / Gender</th>
                      <th>Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (p of stats()!.recentPatients; track p.id) {
                      <tr>
                        <td><a [routerLink]="['/patients', p.id]" class="fw-semibold text-decoration-none">{{ p.patientCode }}</a></td>
                        <td>{{ p.name }}</td>
                        <td>{{ p.age }}y / {{ p.gender }}</td>
                        <td>{{ p.phone }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private dashboardService = inject(DashboardService);

  @ViewChild('statusChartCanvas') statusCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('doctorChartCanvas') doctorCanvas?: ElementRef<HTMLCanvasElement>;

  stats = signal<DashboardStats | null>(null);
  loading = signal(true);
  error = signal('');

  private statusChart?: Chart;
  private doctorChart?: Chart;

  ngOnInit(): void {
    this.loadStats();
  }

  ngAfterViewInit(): void {
    if (this.stats()) {
      this.renderCharts();
    }
  }

  loadStats(): void {
    this.loading.set(true);
    this.error.set('');
    this.dashboardService.getStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loading.set(false);
        setTimeout(() => this.renderCharts(), 0);
      },
      error: () => {
        this.error.set('Failed to load dashboard data.');
        this.loading.set(false);
      }
    });
  }

  private renderCharts(): void {
    const s = this.stats();
    if (!s) return;

    if (this.statusCanvas) {
      this.statusChart?.destroy();
      const labels = Object.keys(s.appointmentStatusCounts);
      const values = Object.values(s.appointmentStatusCounts);
      this.statusChart = new Chart(this.statusCanvas.nativeElement, {
        type: 'doughnut',
        data: {
          labels: labels.map((l) => l.replace('_', ' ')),
          datasets: [{
            data: values,
            backgroundColor: ['#2563EB', '#F59E0B', '#0EA5E9', '#16A34A', '#DC2626']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } }
        }
      });
    }

    if (this.doctorCanvas) {
      this.doctorChart?.destroy();
      this.doctorChart = new Chart(this.doctorCanvas.nativeElement, {
        type: 'bar',
        data: {
          labels: s.doctorWiseStats.map((d) => d.doctorName),
          datasets: [{
            label: 'Appointments Today',
            data: s.doctorWiseStats.map((d) => d.appointmentCount),
            backgroundColor: '#0D9488',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
          plugins: { legend: { display: false } }
        }
      });
    }
  }

  ngOnDestroy(): void {
    this.statusChart?.destroy();
    this.doctorChart?.destroy();
  }
}
