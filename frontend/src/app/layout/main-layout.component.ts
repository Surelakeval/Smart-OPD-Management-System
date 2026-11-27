import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { LoadingService } from '../core/services/loading.service';
import { NotificationService } from '../core/services/notification.service';
import { ToastService } from '../core/services/toast.service';
import { ToastContainerComponent } from '../shared/components/toast-container.component';
import { NotificationItem } from '../shared/models/models';

interface NavItem {
  label: string;
  path: string;
  icon: string;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, ToastContainerComponent],
  template: `
    <div class="d-flex min-vh-100">
      <!-- Sidebar -->
      <aside class="sidebar d-flex flex-column bg-white border-end"
             [class.collapsed]="sidebarCollapsed()"
             [class.mobile-open]="mobileMenuOpen()">
        <div class="sidebar-header d-flex align-items-center justify-content-between px-3 py-3 border-bottom">
          <div class="d-flex align-items-center gap-2 overflow-hidden">
            <div class="brand-icon d-flex align-items-center justify-content-center rounded-3 text-white flex-shrink-0">
              <i class="bi bi-hospital fs-5"></i>
            </div>
            @if (!sidebarCollapsed()) {
              <div class="text-truncate">
                <div class="fw-bold text-dark lh-1">Smart OPD</div>
                <small class="text-muted" style="font-size: 0.72rem;">Outpatient System</small>
              </div>
            }
          </div>
          <button class="btn btn-sm btn-light d-lg-none" (click)="mobileMenuOpen.set(false)">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <nav class="flex-grow-1 p-2 overflow-auto">
          <ul class="nav flex-column gap-1">
            @for (item of navItems; track item.path) {
              <li class="nav-item">
                <a class="nav-link d-flex align-items-center gap-3 rounded-3 px-3 py-2"
                   [routerLink]="item.path"
                   routerLinkActive="active"
                   (click)="mobileMenuOpen.set(false)"
                   [title]="item.label">
                  <i class="bi fs-5" [ngClass]="item.icon"></i>
                  @if (!sidebarCollapsed()) {
                    <span class="text-truncate">{{ item.label }}</span>
                  }
                </a>
              </li>
            }
          </ul>
        </nav>

        <div class="p-2 border-top d-none d-lg-block">
          <button class="btn btn-light w-100 d-flex align-items-center justify-content-center gap-2 btn-sm"
                  (click)="sidebarCollapsed.set(!sidebarCollapsed())">
            <i class="bi" [ngClass]="sidebarCollapsed() ? 'bi-chevron-right' : 'bi-chevron-left'"></i>
            @if (!sidebarCollapsed()) {
              <span>Collapse</span>
            }
          </button>
        </div>
      </aside>

      <!-- Mobile backdrop -->
      @if (mobileMenuOpen()) {
        <div class="sidebar-backdrop d-lg-none" (click)="mobileMenuOpen.set(false)"></div>
      }

      <!-- Main content -->
      <div class="flex-grow-1 d-flex flex-column min-w-0">
        <!-- Top Bar -->
        <header class="topbar bg-white border-bottom px-3 px-md-4 py-2 d-flex align-items-center justify-content-between sticky-top">
          <div class="d-flex align-items-center gap-3">
            <button class="btn btn-light btn-sm d-lg-none" (click)="mobileMenuOpen.set(true)">
              <i class="bi bi-list fs-5"></i>
            </button>
            <div>
              <h5 class="mb-0 fw-semibold">{{ pageTitle() }}</h5>
              <small class="text-muted d-none d-sm-inline">City General Hospital — OPD</small>
            </div>
          </div>

          <div class="d-flex align-items-center gap-2 gap-md-3">
            @if (loadingService.isLoading()) {
              <div class="spinner-border spinner-border-sm text-primary" role="status" title="Loading..."></div>
            }

            <!-- Notification Bell -->
            <div class="position-relative">
              <button class="btn btn-light btn-sm position-relative rounded-circle p-2"
                      (click)="toggleNotifications()"
                      title="Reminders & Notifications">
                <i class="bi bi-bell fs-5"></i>
                @if (notifications().length > 0) {
                  <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                        style="font-size: 0.65rem;">
                    {{ notifications().length > 9 ? '9+' : notifications().length }}
                  </span>
                }
              </button>

              @if (notifOpen()) {
                <div class="dropdown-menu dropdown-menu-end show shadow border p-0 mt-2"
                     style="width: 330px; right: 0; left: auto; max-height: 420px; overflow-y: auto;">
                  <div class="d-flex align-items-center justify-content-between px-3 py-2 border-bottom bg-light">
                    <span class="fw-semibold small">Reminders</span>
                    <button class="btn btn-primary btn-sm py-0 px-2"
                            style="font-size: 0.75rem;"
                            (click)="triggerReminders()">
                      Send Tomorrow
                    </button>
                  </div>
                  @if (notifications().length === 0) {
                    <div class="p-3 text-center text-muted small">No notifications yet.</div>
                  } @else {
                    @for (n of notifications().slice(0, 8); track n.id) {
                      <div class="px-3 py-2 border-bottom small">
                        <div class="fw-semibold text-dark">{{ n.patientName }} ({{ n.appointmentCode }})</div>
                        <div class="text-muted" style="font-size: 0.8rem;">{{ n.message }}</div>
                        <div class="text-secondary mt-1" style="font-size: 0.7rem;">
                          {{ n.channel }} • {{ n.sentAt | date:'short' }}
                        </div>
                      </div>
                    }
                  }
                </div>
              }
            </div>

            <!-- Profile -->
            <div class="d-flex align-items-center gap-2 border-start ps-3">
              <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-semibold"
                   style="width: 34px; height: 34px; font-size: 0.85rem;">
                OP
              </div>
              <div class="d-none d-md-block lh-1">
                <div class="small fw-semibold">OPD Desk</div>
                <small class="text-muted" style="font-size: 0.72rem;">Staff</small>
              </div>
            </div>
          </div>
        </header>

        <!-- Page Body -->
        <main class="flex-grow-1 p-3 p-md-4">
          <router-outlet />
        </main>
      </div>
    </div>

    <app-toast-container />
  `,
  styles: [`
    .sidebar {
      width: 245px;
      transition: width 0.2s ease;
      z-index: 1040;
    }
    .sidebar.collapsed {
      width: 72px;
    }
    .brand-icon {
      width: 36px;
      height: 36px;
      background-color: var(--opd-primary);
    }
    .nav-link {
      color: var(--opd-muted);
      font-weight: 500;
      font-size: 0.92rem;
    }
    .nav-link:hover {
      background-color: #F1F5F9;
      color: var(--opd-text);
    }
    .nav-link.active {
      background-color: #EFF6FF;
      color: var(--opd-primary);
      font-weight: 600;
    }
    .sidebar-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      z-index: 1035;
    }
    @media (max-width: 991.98px) {
      .sidebar {
        position: fixed;
        top: 0;
        bottom: 0;
        left: -260px;
        transition: left 0.2s ease;
      }
      .sidebar.mobile-open {
        left: 0;
      }
    }
  `]
})
export class MainLayoutComponent implements OnInit {
  loadingService = inject(LoadingService);
  private notifService = inject(NotificationService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  sidebarCollapsed = signal(false);
  mobileMenuOpen = signal(false);
  notifOpen = signal(false);
  notifications = signal<NotificationItem[]>([]);
  pageTitle = signal('Dashboard');

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: 'bi-speedometer2' },
    { label: 'Patients', path: '/patients', icon: 'bi-people' },
    { label: 'Appointments', path: '/appointments', icon: 'bi-calendar-check' },
    { label: 'Doctors', path: '/doctors', icon: 'bi-person-badge' },
    { label: 'Doctor Panel', path: '/doctor-panel', icon: 'bi-clipboard2-pulse' },
    { label: 'Consultations', path: '/consultations', icon: 'bi-file-medical' },
    { label: 'Live Queue', path: '/queue', icon: 'bi-display' },
    { label: 'Reports', path: '/reports', icon: 'bi-bar-chart-line' }
  ];

  ngOnInit(): void {
    this.updateTitle(this.router.url);
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.updateTitle(e.urlAfterRedirects));

    this.loadNotifications();
  }

  private updateTitle(url: string): void {
    if (url.includes('/dashboard')) this.pageTitle.set('Dashboard');
    else if (url.includes('/patients/')) this.pageTitle.set('Patient Details');
    else if (url.includes('/patients')) this.pageTitle.set('Patients');
    else if (url.includes('/appointments')) this.pageTitle.set('Appointments');
    else if (url.includes('/doctors')) this.pageTitle.set('Doctors');
    else if (url.includes('/doctor-panel')) this.pageTitle.set('Doctor Panel');
    else if (url.includes('/consultations/new')) this.pageTitle.set('New Consultation');
    else if (url.includes('/consultations')) this.pageTitle.set('Consultations');
    else if (url.includes('/queue')) this.pageTitle.set('Live Queue — Now Serving');
    else if (url.includes('/reports')) this.pageTitle.set('Reports & Analytics');
  }

  loadNotifications(): void {
    this.notifService.getAll().subscribe({
      next: (list) => this.notifications.set(list),
      error: () => {}
    });
  }

  toggleNotifications(): void {
    const next = !this.notifOpen();
    this.notifOpen.set(next);
    if (next) this.loadNotifications();
  }

  triggerReminders(): void {
    this.notifService.sendReminders().subscribe({
      next: (res) => {
        this.toastService.success(`${res.count} reminder(s) sent for tomorrow's appointments.`);
        this.loadNotifications();
      }
    });
  }
}
