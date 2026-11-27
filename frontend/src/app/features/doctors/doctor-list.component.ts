import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DoctorService } from '../../core/services/doctor.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { Doctor } from '../../shared/models/models';

@Component({
  selector: 'app-doctor-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <div class="input-group" style="max-width: 340px;">
        <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
        <input type="text" class="form-control" placeholder="Search doctor, department..."
               [ngModel]="searchText()" (ngModelChange)="searchText.set($event)">
        @if (searchText()) {
          <button class="btn btn-outline-secondary" (click)="searchText.set('')"><i class="bi bi-x-lg"></i></button>
        }
      </div>

      <button class="btn btn-primary" (click)="openForm()">
        <i class="bi bi-plus-lg me-1"></i> Add Doctor
      </button>
    </div>

    <div class="card-opd p-3">
      @if (loading()) {
        <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
      } @else if (filteredDoctors().length === 0) {
        <div class="text-center py-5 text-muted">No doctors found.</div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Specialization</th>
                <th>Department</th>
                <th>Phone</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (d of filteredDoctors(); track d.id) {
                <tr>
                  <td class="fw-semibold">{{ d.doctorCode }}</td>
                  <td class="fw-medium">{{ d.name }}</td>
                  <td>{{ d.specialization }}</td>
                  <td>{{ d.department }}</td>
                  <td>{{ d.phone }}</td>
                  <td>
                    <span class="badge rounded-pill"
                          [ngClass]="d.available ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'">
                      {{ d.available ? 'Available' : 'Unavailable' }}
                    </span>
                  </td>
                  <td class="text-end">
                    <div class="btn-group btn-group-sm">
                      <button class="btn btn-outline-secondary" (click)="toggleAvailability(d)"
                              [title]="d.available ? 'Deactivate' : 'Activate'">
                        <i class="bi" [ngClass]="d.available ? 'bi-toggle-on text-success' : 'bi-toggle-off'"></i>
                      </button>
                      <button class="btn btn-outline-secondary" (click)="openForm(d)" title="Edit">
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button class="btn btn-outline-danger" (click)="deletingDoctor.set(d)" title="Delete">
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (modalOpen()) {
      <div class="modal fade show d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.45);">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header border-bottom">
              <h5 class="modal-title fw-semibold">{{ editingDoctor() ? 'Edit Doctor' : 'Add Doctor' }}</h5>
              <button type="button" class="btn-close" (click)="modalOpen.set(false)"></button>
            </div>
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="modal-body">
                <div class="mb-3">
                  <label class="form-label fw-medium">Doctor Name *</label>
                  <input type="text" class="form-control" formControlName="name" [class.is-invalid]="isInvalid('name')">
                </div>
                <div class="row g-3 mb-3">
                  <div class="col-6">
                    <label class="form-label fw-medium">Specialization *</label>
                    <input type="text" class="form-control" formControlName="specialization" [class.is-invalid]="isInvalid('specialization')">
                  </div>
                  <div class="col-6">
                    <label class="form-label fw-medium">Department *</label>
                    <input type="text" class="form-control" formControlName="department" [class.is-invalid]="isInvalid('department')">
                  </div>
                </div>
                <div class="mb-3">
                  <label class="form-label fw-medium">Phone *</label>
                  <input type="text" class="form-control" formControlName="phone" [class.is-invalid]="isInvalid('phone')">
                </div>
                <div class="form-check form-switch">
                  <input class="form-check-input" type="checkbox" formControlName="available" id="docAvail">
                  <label class="form-check-label" for="docAvail">Available for Appointments</label>
                </div>
              </div>
              <div class="modal-footer border-top">
                <button type="button" class="btn btn-light border" (click)="modalOpen.set(false)">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
                  {{ saving() ? 'Saving...' : 'Save Doctor' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="!!deletingDoctor()"
      title="Delete Doctor"
      [message]="'Delete ' + (deletingDoctor()?.name || '') + '?'"
      confirmText="Delete"
      (confirm)="executeDelete()"
      (cancel)="deletingDoctor.set(null)" />
  `
})
export class DoctorListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private doctorService = inject(DoctorService);
  private toastService = inject(ToastService);

  doctors = signal<Doctor[]>([]);
  loading = signal(true);
  searchText = signal('');
  modalOpen = signal(false);
  saving = signal(false);
  editingDoctor = signal<Doctor | null>(null);
  deletingDoctor = signal<Doctor | null>(null);

  filteredDoctors = computed(() => {
    const q = this.searchText().trim().toLowerCase();
    if (!q) return this.doctors();
    return this.doctors().filter((d) =>
      d.name.toLowerCase().includes(q) ||
      d.specialization.toLowerCase().includes(q) ||
      d.department.toLowerCase().includes(q) ||
      d.doctorCode.toLowerCase().includes(q)
    );
  });

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    specialization: ['', Validators.required],
    department: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(/^[6-9][0-9]{9}$/)]],
    available: [true]
  });

  ngOnInit(): void {
    this.loadDoctors();
  }

  loadDoctors(): void {
    this.loading.set(true);
    this.doctorService.getAll().subscribe({
      next: (list) => {
        this.doctors.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  openForm(d?: Doctor): void {
    if (d) {
      this.editingDoctor.set(d);
      this.form.patchValue(d);
    } else {
      this.editingDoctor.set(null);
      this.form.reset({ available: true });
    }
    this.modalOpen.set(true);
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.value;
    const req = {
      name: v.name!,
      specialization: v.specialization!,
      department: v.department!,
      phone: v.phone!,
      available: !!v.available
    };
    const ed = this.editingDoctor();
    const obs = ed ? this.doctorService.update(ed.id, req) : this.doctorService.create(req);
    obs.subscribe({
      next: () => {
        this.toastService.success(ed ? 'Doctor updated.' : 'Doctor added.');
        this.saving.set(false);
        this.modalOpen.set(false);
        this.loadDoctors();
      },
      error: () => this.saving.set(false)
    });
  }

  toggleAvailability(d: Doctor): void {
    this.doctorService.toggleAvailability(d.id, !d.available).subscribe({
      next: (updated) => {
        this.toastService.success(`${updated.name} is now ${updated.available ? 'available' : 'unavailable'}.`);
        this.loadDoctors();
      }
    });
  }

  executeDelete(): void {
    const d = this.deletingDoctor();
    if (!d) return;
    this.doctorService.delete(d.id).subscribe({
      next: () => {
        this.toastService.success('Doctor deleted.');
        this.deletingDoctor.set(null);
        this.loadDoctors();
      },
      error: () => this.deletingDoctor.set(null)
    });
  }
}
