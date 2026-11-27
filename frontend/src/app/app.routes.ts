import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent)
      },
      {
        path: 'patients',
        loadComponent: () =>
          import('./features/patients/patient-list.component').then((m) => m.PatientListComponent)
      },
      {
        path: 'patients/:id',
        loadComponent: () =>
          import('./features/patients/patient-detail.component').then((m) => m.PatientDetailComponent)
      },
      {
        path: 'doctors',
        loadComponent: () =>
          import('./features/doctors/doctor-list.component').then((m) => m.DoctorListComponent)
      },
      {
        path: 'appointments',
        loadComponent: () =>
          import('./features/appointments/appointment-list.component').then((m) => m.AppointmentListComponent)
      },
      {
        path: 'doctor-panel',
        loadComponent: () =>
          import('./features/doctor-panel/doctor-panel.component').then((m) => m.DoctorPanelComponent)
      },
      {
        path: 'consultations',
        loadComponent: () =>
          import('./features/consultations/consultation-history.component').then((m) => m.ConsultationHistoryComponent)
      },
      {
        path: 'consultations/new/:appointmentId',
        loadComponent: () =>
          import('./features/consultations/consultation-form.component').then((m) => m.ConsultationFormComponent)
      },
      {
        path: 'queue',
        loadComponent: () =>
          import('./features/queue/live-queue.component').then((m) => m.LiveQueueComponent)
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/reports/reports.component').then((m) => m.ReportsComponent)
      }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
