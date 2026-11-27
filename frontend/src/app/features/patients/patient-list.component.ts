import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PatientService } from '../../core/services/patient.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { Gender, Patient } from '../../shared/models/models';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    PaginationComponent,
    ConfirmDialogComponent
  ],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <div class="input-group" style="max-width: 380px;">
        <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
        <input type="text" class="form-control" placeholder="Search by name, phone, or code..."
               [(ngModel)]="searchQuery" (keyup.enter)="onSearch()">
        @if (searchQuery) {
          <button class="btn btn-outline-secondary" type="button" (click)="clearSearch()" title="Clear">
            <i class="bi bi-x-lg"></i>
          </button>
        }
        <button class="btn btn-outline-primary" type="button" (click)="onSearch()">Search</button>
      </div>

      <button class="btn btn-primary" (click)="openForm()">
        <i class="bi bi-plus-lg me-1"></i> Register Patient
      </button>
    </div>

    <div class="card-opd p-3">
      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-primary"></div>
        </div>
      } @else if (error()) {
        <div class="alert alert-danger mb-0 d-flex justify-content-between align-items-center">
          <span>{{ error() }}</span>
          <button class="btn btn-sm btn-outline-danger" (click)="loadPatients()">Retry</button>
        </div>
      } @else if (patients().length === 0) {
        <div class="text-center py-5 text-muted">
          <i class="bi bi-people fs-1 d-block mb-2"></i>
          No patients found.
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Gender</th>
                <th>Age</th>
                <th>Phone</th>
                <th>Registered</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (p of patients(); track p.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/patients', p.id]" class="fw-semibold text-decoration-none">
                      {{ p.patientCode }}
                    </a>
                  </td>
                  <td class="fw-medium">{{ p.name }}</td>
                  <td>{{ p.gender }}</td>
                  <td>{{ p.age }}</td>
                  <td>{{ p.phone }}</td>
                  <td>{{ p.createdAt | date:'mediumDate' }}</td>
                  <td class="text-end">
                    <div class="btn-group btn-group-sm">
                      <a [routerLink]="['/patients', p.id]" class="btn btn-outline-secondary" title="View Details">
                        <i class="bi bi-eye"></i>
                      </a>
                      <a routerLink="/appointments" [queryParams]="{patientId: p.id, book: true}"
                         class="btn btn-outline-primary" title="Book Appointment">
                        <i class="bi bi-calendar-plus"></i>
                      </a>
                      <button class="btn btn-outline-secondary" (click)="openForm(p)" title="Edit">
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button class="btn btn-outline-danger" (click)="confirmDelete(p)" title="Delete">
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <app-pagination [page]="page()" [totalPages]="totalPages()" [totalElements]="totalElements()"
                        (pageChange)="onPageChange($event)" />
      }
    </div>

    <!-- Register / Edit Modal -->
    @if (modalOpen()) {
      <div class="modal fade show d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.45);">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header border-bottom">
              <h5 class="modal-title fw-semibold">{{ editingPatient() ? 'Edit Patient' : 'Register New Patient' }}</h5>
              <button type="button" class="btn-close" (click)="closeForm()"></button>
            </div>
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="modal-body">
                <div class="mb-3">
                  <label class="form-label fw-medium">Full Name *</label>
                  <input type="text" class="form-control" formControlName="name"
                         [class.is-invalid]="isInvalid('name')" placeholder="e.g. Ravi Kumar">
                  @if (isInvalid('name')) {
                    <div class="invalid-feedback">Name is required (2–100 characters).</div>
                  }
                </div>

                <div class="row g-3 mb-3">
                  <div class="col-6">
                    <label class="form-label fw-medium">Gender *</label>
                    <select class="form-select" formControlName="gender" [class.is-invalid]="isInvalid('gender')">
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <div class="col-6">
                    <label class="form-label fw-medium">Age *</label>
                    <input type="number" class="form-control" formControlName="age"
                           [class.is-invalid]="isInvalid('age')" min="0" max="120">
                    @if (isInvalid('age')) {
                      <div class="invalid-feedback">Age must be 0–120.</div>
                    }
                  </div>
                </div>

                <div class="mb-0">
                  <label class="form-label fw-medium">Mobile Number *</label>
                  <input type="text" class="form-control" formControlName="phone"
                         [class.is-invalid]="isInvalid('phone')" placeholder="10-digit Indian mobile (6-9...)">
                  @if (isInvalid('phone')) {
                    <div class="invalid-feedback">Enter a valid 10-digit mobile number starting with 6–9.</div>
                  }
                </div>
              </div>
              <div class="modal-footer border-top">
                <button type="button" class="btn btn-light border" (click)="closeForm()">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
                  {{ saving() ? 'Saving...' : (editingPatient() ? 'Update Patient' : 'Register Patient') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="!!deletingPatient()"
      title="Delete Patient"
      [message]="'Delete patient ' + (deletingPatient()?.name || '') + '? Patients with appointments cannot be deleted.'"
      confirmText="Delete"
      (confirm)="executeDelete()"
      (cancel)="deletingPatient.set(null)" />
  `
})
export class PatientListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private patientService = inject(PatientService);
  private toastService = inject(ToastService);

  patients = signal<Patient[]>([]);
  loading = signal(true);
  error = signal('');
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  searchQuery = '';

  modalOpen = signal(false);
  saving = signal(false);
  editingPatient = signal<Patient | null>(null);
  deletingPatient = signal<Patient | null>(null);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    gender: ['MALE' as Gender, Validators.required],
    age: [null as number | null, [Validators.required, Validators.min(0), Validators.max(120)]],
    phone: ['', [Validators.required, Validators.pattern(/^[6-9][0-9]{9}$/)]]
  });

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading.set(true);
    this.error.set('');
    const q = this.searchQuery.trim();
    const obs = q
      ? this.patientService.search(q, this.page(), 10)
      : this.patientService.getAll(this.page(), 10);

    obs.subscribe({
      next: (res) => {
        this.patients.set(res.content);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load patients.');
        this.loading.set(false);
      }
    });
  }

  onSearch(): void {
    this.page.set(0);
    this.loadPatients();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.page.set(0);
    this.loadPatients();
  }

  onPageChange(p: number): void {
    this.page.set(p);
    this.loadPatients();
  }

  openForm(patient?: Patient): void {
    if (patient) {
      this.editingPatient.set(patient);
      this.form.patchValue({
        name: patient.name,
        gender: patient.gender,
        age: patient.age,
        phone: patient.phone
      });
    } else {
      this.editingPatient.set(null);
      this.form.reset({ gender: 'MALE' });
    }
    this.modalOpen.set(true);
  }

  closeForm(): void {
    this.modalOpen.set(false);
  }

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const val = this.form.value;
    const req = {
      name: val.name!,
      gender: val.gender as Gender,
      age: Number(val.age),
      phone: val.phone!
    };

    const editing = this.editingPatient();
    const obs = editing
      ? this.patientService.update(editing.id, req)
      : this.patientService.create(req);

    obs.subscribe({
      next: () => {
        this.toastService.success(editing ? 'Patient updated.' : 'Patient registered.');
        this.saving.set(false);
        this.closeForm();
        this.loadPatients();
      },
      error: () => this.saving.set(false)
    });
  }

  confirmDelete(p: Patient): void {
    this.deletingPatient.set(p);
  }

  executeDelete(): void {
    const p = this.deletingPatient();
    if (!p) return;
    this.patientService.delete(p.id).subscribe({
      next: () => {
        this.toastService.success('Patient deleted.');
        this.deletingPatient.set(null);
        this.loadPatients();
      },
      error: () => this.deletingPatient.set(null)
    });
  }
}
