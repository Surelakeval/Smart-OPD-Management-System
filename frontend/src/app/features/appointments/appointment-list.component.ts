import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AppointmentService } from '../../core/services/appointment.service';
import { DoctorService } from '../../core/services/doctor.service';
import { PatientService } from '../../core/services/patient.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { Appointment, AppointmentStatus, Doctor, Patient, Slot } from '../../shared/models/models';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    StatusBadgeComponent,
    PaginationComponent,
    ConfirmDialogComponent
  ],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <ul class="nav nav-pills bg-white p-1 rounded-3 border">
        <li class="nav-item">
          <button class="nav-link py-1 px-3" [class.active]="tab() === 'today'" (click)="switchTab('today')">
            Today's Appointments
          </button>
        </li>
        <li class="nav-item">
          <button class="nav-link py-1 px-3" [class.active]="tab() === 'all'" (click)="switchTab('all')">
            All Appointments
          </button>
        </li>
      </ul>

      <button class="btn btn-primary" (click)="openBookingModal()">
        <i class="bi bi-calendar-plus me-1"></i> Book Appointment
      </button>
    </div>

    @if (tab() === 'all') {
      <div class="card-opd p-3 mb-3">
        <div class="row g-2 align-items-end">
          <div class="col-md-3">
            <label class="form-label small text-muted mb-1">Search Patient / Code</label>
            <input type="text" class="form-control form-control-sm" [(ngModel)]="filterQuery"
                   placeholder="Name or A-..." (keyup.enter)="applyFilters()">
          </div>
          <div class="col-md-2">
            <label class="form-label small text-muted mb-1">Date</label>
            <input type="date" class="form-control form-control-sm" [(ngModel)]="filterDate">
          </div>
          <div class="col-md-3">
            <label class="form-label small text-muted mb-1">Doctor</label>
            <select class="form-select form-select-sm" [(ngModel)]="filterDoctorId">
              <option [ngValue]="null">All Doctors</option>
              @for (d of doctors(); track d.id) {
                <option [ngValue]="d.id">{{ d.name }}</option>
              }
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label small text-muted mb-1">Status</label>
            <select class="form-select form-select-sm" [(ngModel)]="filterStatus">
              <option value="">All Statuses</option>
              <option value="BOOKED">Booked</option>
              <option value="CHECKED_IN">Checked In</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div class="col-md-2 d-flex gap-1">
            <button class="btn btn-primary btn-sm flex-grow-1" (click)="applyFilters()">Filter</button>
            <button class="btn btn-light border btn-sm" (click)="resetFilters()">Reset</button>
          </div>
        </div>
      </div>
    }

    <div class="card-opd p-3">
      @if (loading()) {
        <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
      } @else if (appointments().length === 0) {
        <div class="text-center py-5 text-muted">
          <i class="bi bi-calendar-x fs-1 d-block mb-2"></i>
          No appointments found.
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Token</th>
                <th>Code</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date & Time</th>
                <th>Type</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (a of appointments(); track a.id) {
                <tr>
                  <td><span class="badge bg-dark-subtle text-dark fs-6">#{{ a.tokenNumber }}</span></td>
                  <td class="fw-medium">{{ a.appointmentCode }}</td>
                  <td>
                    <a [routerLink]="['/patients', a.patient.id]" class="text-decoration-none fw-medium">
                      {{ a.patient.name }}
                    </a>
                    <div class="small text-muted">{{ a.patient.patientCode }}</div>
                  </td>
                  <td>
                    <div>{{ a.doctor.name }}</div>
                    <div class="small text-muted">{{ a.doctor.specialization }}</div>
                  </td>
                  <td>{{ a.appointmentDate }} • {{ a.appointmentTime.slice(0, 5) }}</td>
                  <td>
                    <span class="badge" [ngClass]="a.walkIn ? 'bg-info-subtle text-info' : 'bg-light text-dark border'">
                      {{ a.walkIn ? 'Walk-in' : 'Scheduled' }}
                    </span>
                  </td>
                  <td><app-status-badge [status]="a.status" /></td>
                  <td class="text-end">
                    <div class="btn-group btn-group-sm">
                      @if (a.status === 'BOOKED') {
                        <button class="btn btn-outline-warning" (click)="checkIn(a)">Check In</button>
                        <button class="btn btn-outline-danger" (click)="cancellingAppt.set(a)">Cancel</button>
                      } @else if (a.status === 'CHECKED_IN') {
                        <button class="btn btn-outline-primary" (click)="startConsult(a)">Start Consultation</button>
                        <button class="btn btn-outline-danger" (click)="cancellingAppt.set(a)">Cancel</button>
                      } @else if (a.status === 'IN_PROGRESS') {
                        <a [routerLink]="['/consultations/new', a.id]" class="btn btn-primary">Open Consultation</a>
                      } @else if (a.status === 'COMPLETED') {
                        <a [routerLink]="['/patients', a.patient.id]" class="btn btn-outline-success">View History</a>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        @if (tab() === 'all') {
          <app-pagination [page]="page()" [totalPages]="totalPages()" [totalElements]="totalElements()"
                          (pageChange)="onPageChange($event)" />
        }
      }
    </div>

    <!-- Booking Modal -->
    @if (bookingOpen()) {
      <div class="modal fade show d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.45);">
        <div class="modal-dialog modal-lg modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header border-bottom">
              <h5 class="modal-title fw-semibold">Book Appointment</h5>
              <button type="button" class="btn-close" (click)="bookingOpen.set(false)"></button>
            </div>
            <form [formGroup]="bookingForm" (ngSubmit)="submitBooking()">
              <div class="modal-body">
                <!-- Patient search-select -->
                <div class="mb-3">
                  <label class="form-label fw-medium">Search & Select Patient *</label>
                  <div class="input-group mb-2">
                    <input type="text" class="form-control" placeholder="Type name, phone, or P-..."
                           [ngModel]="patientSearch()" (ngModelChange)="searchPatients($event)"
                           [ngModelOptions]="{standalone: true}">
                  </div>
                  <select class="form-select" formControlName="patientId">
                    <option [ngValue]="null">-- Select Patient --</option>
                    @for (p of patientOptions(); track p.id) {
                      <option [ngValue]="p.id">{{ p.patientCode }} — {{ p.name }} ({{ p.phone }})</option>
                    }
                  </select>
                </div>

                <div class="row g-3 mb-3">
                  <div class="col-md-6">
                    <label class="form-label fw-medium">Doctor *</label>
                    <select class="form-select" formControlName="doctorId" (change)="loadSlots()">
                      <option [ngValue]="null">-- Select Available Doctor --</option>
                      @for (d of availableDoctors(); track d.id) {
                        <option [ngValue]="d.id">{{ d.name }} ({{ d.specialization }})</option>
                      }
                    </select>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label fw-medium">Appointment Date *</label>
                    <input type="date" class="form-control" formControlName="appointmentDate"
                           [min]="todayStr" (change)="loadSlots()">
                  </div>
                </div>

                <div class="form-check form-switch mb-3">
                  <input class="form-check-input" type="checkbox" formControlName="walkIn" id="walkInToggle">
                  <label class="form-check-label fw-medium" for="walkInToggle">
                    Walk-in Patient (auto-checked in)
                  </label>
                </div>

                <!-- Slot Picker -->
                <div class="mb-3">
                  <label class="form-label fw-medium">
                    Select Time Slot {{ bookingForm.get('walkIn')?.value ? '(Optional for Walk-in)' : '*' }}
                  </label>
                  @if (slotsLoading()) {
                    <div class="small text-muted">Loading slots...</div>
                  } @else if (slots().length === 0) {
                    <div class="small text-muted">Select a doctor and date to view available slots.</div>
                  } @else {
                    <div class="d-flex flex-wrap gap-2" style="max-height: 180px; overflow-y: auto;">
                      @for (s of slots(); track s.time) {
                        <button type="button" class="btn btn-sm"
                                [disabled]="!s.available"
                                [ngClass]="selectedSlot() === s.time ? 'btn-primary' : (s.available ? 'btn-outline-primary' : 'btn-light text-muted text-decoration-line-through')"
                                (click)="selectSlot(s.time)">
                          {{ s.time }}
                        </button>
                      }
                    </div>
                  }
                </div>

                <div class="mb-0">
                  <label class="form-label fw-medium">Reason for Visit</label>
                  <textarea class="form-control" rows="2" formControlName="reason" placeholder="Chief complaint..."></textarea>
                </div>
              </div>
              <div class="modal-footer border-top">
                <button type="button" class="btn btn-light border" (click)="bookingOpen.set(false)">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="!canSubmitBooking() || saving()">
                  {{ saving() ? 'Booking...' : 'Confirm Booking' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="!!cancellingAppt()"
      title="Cancel Appointment"
      [message]="'Cancel appointment ' + (cancellingAppt()?.appointmentCode || '') + '?'"
      confirmText="Cancel Appointment"
      (confirm)="executeCancel()"
      (cancel)="cancellingAppt.set(null)" />
  `
})
export class AppointmentListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private apptService = inject(AppointmentService);
  private doctorService = inject(DoctorService);
  private patientService = inject(PatientService);
  private toastService = inject(ToastService);

  todayStr = new Date().toISOString().split('T')[0];

  tab = signal<'today' | 'all'>('today');
  appointments = signal<Appointment[]>([]);
  doctors = signal<Doctor[]>([]);
  availableDoctors = signal<Doctor[]>([]);
  loading = signal(true);

  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);

  filterQuery = '';
  filterDate = '';
  filterDoctorId: number | null = null;
  filterStatus: AppointmentStatus | '' = '';

  bookingOpen = signal(false);
  saving = signal(false);
  patientSearch = signal('');
  patientOptions = signal<Patient[]>([]);
  slots = signal<Slot[]>([]);
  slotsLoading = signal(false);
  selectedSlot = signal('');
  cancellingAppt = signal<Appointment | null>(null);

  bookingForm = this.fb.group({
    patientId: [null as number | null, Validators.required],
    doctorId: [null as number | null, Validators.required],
    appointmentDate: [this.todayStr, Validators.required],
    reason: [''],
    walkIn: [false]
  });

  ngOnInit(): void {
    this.doctorService.getAll().subscribe((list) => this.doctors.set(list));
    this.doctorService.getAvailable().subscribe((list) => this.availableDoctors.set(list));
    this.patientService.getAll(0, 20).subscribe((res) => this.patientOptions.set(res.content));

    this.loadAppointments();

    // Check for prefill queryParams (e.g. from follow-up or patient detail)
    this.route.queryParams.subscribe((params) => {
      if (params['book'] === 'true' || params['patientId'] || params['doctorId']) {
        this.openBookingModal(
          params['patientId'] ? Number(params['patientId']) : undefined,
          params['doctorId'] ? Number(params['doctorId']) : undefined
        );
      }
    });
  }

  switchTab(t: 'today' | 'all'): void {
    this.tab.set(t);
    this.page.set(0);
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.loading.set(true);
    if (this.tab() === 'today') {
      this.apptService.getToday().subscribe({
        next: (list) => {
          this.appointments.set(list);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
    } else {
      this.apptService.getAll({
        date: this.filterDate || undefined,
        doctorId: this.filterDoctorId,
        status: this.filterStatus,
        query: this.filterQuery.trim() || undefined,
        page: this.page(),
        size: 10
      }).subscribe({
        next: (res) => {
          this.appointments.set(res.content);
          this.totalPages.set(res.totalPages);
          this.totalElements.set(res.totalElements);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
    }
  }

  applyFilters(): void {
    this.page.set(0);
    this.loadAppointments();
  }

  resetFilters(): void {
    this.filterQuery = '';
    this.filterDate = '';
    this.filterDoctorId = null;
    this.filterStatus = '';
    this.applyFilters();
  }

  onPageChange(p: number): void {
    this.page.set(p);
    this.loadAppointments();
  }

  openBookingModal(patientId?: number, doctorId?: number): void {
    this.selectedSlot.set('');
    this.slots.set([]);
    this.bookingForm.reset({
      patientId: patientId ?? null,
      doctorId: doctorId ?? null,
      appointmentDate: this.todayStr,
      reason: '',
      walkIn: false
    });
    if (patientId) {
      this.patientService.getById(patientId).subscribe((p) => {
        if (!this.patientOptions().some((x) => x.id === p.id)) {
          this.patientOptions.update((list) => [p, ...list]);
        }
      });
    }
    this.bookingOpen.set(true);
    if (doctorId) {
      this.loadSlots();
    }
  }

  searchPatients(q: string): void {
    this.patientSearch.set(q);
    if (q.trim().length >= 1) {
      this.patientService.search(q.trim(), 0, 20).subscribe((res) => this.patientOptions.set(res.content));
    } else {
      this.patientService.getAll(0, 20).subscribe((res) => this.patientOptions.set(res.content));
    }
  }

  loadSlots(): void {
    const docId = this.bookingForm.get('doctorId')?.value;
    const date = this.bookingForm.get('appointmentDate')?.value;
    if (!docId || !date) return;

    this.slotsLoading.set(true);
    this.selectedSlot.set('');
    this.doctorService.getSlots(docId, date).subscribe({
      next: (list) => {
        this.slots.set(list);
        this.slotsLoading.set(false);
      },
      error: () => this.slotsLoading.set(false)
    });
  }

  selectSlot(time: string): void {
    this.selectedSlot.set(time);
  }

  canSubmitBooking(): boolean {
    if (this.bookingForm.invalid) return false;
    if (this.bookingForm.get('walkIn')?.value) return true;
    return !!this.selectedSlot();
  }

  submitBooking(): void {
    if (!this.canSubmitBooking()) return;
    this.saving.set(true);
    const v = this.bookingForm.value;
    this.apptService.book({
      patientId: v.patientId!,
      doctorId: v.doctorId!,
      appointmentDate: v.appointmentDate!,
      appointmentTime: this.selectedSlot() || undefined,
      reason: v.reason || undefined,
      walkIn: !!v.walkIn
    }).subscribe({
      next: (created) => {
        this.toastService.success(`Booked! Token #${created.tokenNumber} (${created.appointmentCode})`);
        this.saving.set(false);
        this.bookingOpen.set(false);
        this.loadAppointments();
      },
      error: () => this.saving.set(false)
    });
  }

  checkIn(a: Appointment): void {
    this.apptService.updateStatus(a.id, 'CHECKED_IN').subscribe({
      next: () => {
        this.toastService.success(`Checked in Token #${a.tokenNumber}`);
        this.loadAppointments();
      }
    });
  }

  startConsult(a: Appointment): void {
    this.apptService.startConsultation(a.id).subscribe({
      next: () => {
        this.router.navigate(['/consultations/new', a.id]);
      }
    });
  }

  executeCancel(): void {
    const a = this.cancellingAppt();
    if (!a) return;
    this.apptService.updateStatus(a.id, 'CANCELLED').subscribe({
      next: () => {
        this.toastService.info(`Cancelled appointment ${a.appointmentCode}`);
        this.cancellingAppt.set(null);
        this.loadAppointments();
      },
      error: () => this.cancellingAppt.set(null)
    });
  }
}
