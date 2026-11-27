import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Subscription, interval, switchMap } from 'rxjs';
import { DashboardService } from '../../core/services/dashboard.service';
import { QueueItem } from '../../shared/models/models';

interface DoctorQueueGroup {
  doctorId: number;
  doctorName: string;
  nowServing: QueueItem | null;
  nextThree: QueueItem[];
}

@Component({
  selector: 'app-live-queue',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div class="d-flex align-items-center gap-2 text-muted small">
        <span class="badge bg-success-subtle text-success">
          <i class="bi bi-broadcast me-1"></i> Auto-refreshing every 5s
        </span>
        @if (lastUpdated()) {
          <span>Last updated: {{ lastUpdated() | date:'mediumTime' }}</span>
        }
      </div>
      <button class="btn btn-sm btn-light border" (click)="refresh()">
        <i class="bi bi-arrow-clockwise me-1"></i> Refresh Now
      </button>
    </div>

    @if (groups().length === 0) {
      <div class="card-opd p-5 text-center text-muted">
        <i class="bi bi-display fs-1 d-block mb-2"></i>
        No active tokens in today's queue right now.
      </div>
    } @else {
      <div class="row g-4">
        @for (g of groups(); track g.doctorId) {
          <div class="col-md-6 col-xl-4">
            <div class="card-opd overflow-hidden h-100">
              <div class="p-3 bg-primary text-white">
                <h6 class="mb-0 fw-bold">{{ g.doctorName }}</h6>
              </div>
              <div class="p-3">
                <div class="text-uppercase small fw-semibold text-muted mb-2">Now Serving</div>
                @if (g.nowServing) {
                  <div class="p-3 rounded-3 bg-primary-subtle border border-primary mb-3 d-flex justify-content-between align-items-center">
                    <div>
                      <div class="fs-2 fw-bold text-primary">#{{ g.nowServing.tokenNumber }}</div>
                      <div class="fw-semibold">{{ g.nowServing.patientName }}</div>
                    </div>
                    <span class="badge bg-primary">IN PROGRESS</span>
                  </div>
                } @else {
                  <div class="p-3 rounded-3 bg-light border text-muted text-center mb-3">
                    Waiting to call next patient
                  </div>
                }

                <div class="text-uppercase small fw-semibold text-muted mb-2">Next in Queue</div>
                @if (g.nextThree.length === 0) {
                  <div class="small text-muted">No waiting patients.</div>
                } @else {
                  <ul class="list-group list-group-flush">
                    @for (item of g.nextThree; track item.appointmentId) {
                      <li class="list-group-item px-0 d-flex justify-content-between align-items-center">
                        <div>
                          <span class="badge bg-dark-subtle text-dark me-2">#{{ item.tokenNumber }}</span>
                          <span class="fw-medium">{{ item.patientName }}</span>
                        </div>
                        <small class="text-muted">{{ item.status.replace('_', ' ') }}</small>
                      </li>
                    }
                  </ul>
                }
              </div>
            </div>
          </div>
        }
      </div>
    }
  `
})
export class LiveQueueComponent implements OnInit, OnDestroy {
  private dashboardService = inject(DashboardService);
  private sub?: Subscription;

  items = signal<QueueItem[]>([]);
  lastUpdated = signal<Date | null>(null);

  groups = computed<DoctorQueueGroup[]>(() => {
    const map = new Map<number, DoctorQueueGroup>();
    for (const item of this.items()) {
      let g = map.get(item.doctorId);
      if (!g) {
        g = { doctorId: item.doctorId, doctorName: item.doctorName, nowServing: null, nextThree: [] };
        map.set(item.doctorId, g);
      }
      if (item.status === 'IN_PROGRESS' && !g.nowServing) {
        g.nowServing = item;
      } else if (item.status === 'CHECKED_IN' || item.status === 'BOOKED') {
        if (g.nextThree.length < 3) {
          g.nextThree.push(item);
        }
      }
    }
    return Array.from(map.values());
  });

  ngOnInit(): void {
    this.refresh();
    this.sub = interval(5000)
      .pipe(switchMap(() => this.dashboardService.getNowServing()))
      .subscribe((data) => {
        this.items.set(data);
        this.lastUpdated.set(new Date());
      });
  }

  refresh(): void {
    this.dashboardService.getNowServing().subscribe((data) => {
      this.items.set(data);
      this.lastUpdated.set(new Date());
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
