import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1090;">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast show align-items-center border-0 shadow-sm mb-2"
             [ngClass]="{
               'text-bg-success': toast.type === 'success',
               'text-bg-danger': toast.type === 'error',
               'text-bg-warning': toast.type === 'warning',
               'text-bg-primary': toast.type === 'info'
             }"
             role="alert">
          <div class="d-flex">
            <div class="toast-body d-flex align-items-center gap-2">
              <i class="bi"
                 [ngClass]="{
                   'bi-check-circle-fill': toast.type === 'success',
                   'bi-exclamation-triangle-fill': toast.type === 'error' || toast.type === 'warning',
                   'bi-info-circle-fill': toast.type === 'info'
                 }"></i>
              <span>{{ toast.text }}</span>
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto"
                    (click)="toastService.dismiss(toast.id)" aria-label="Close"></button>
          </div>
        </div>
      }
    </div>
  `
})
export class ToastContainerComponent {
  toastService = inject(ToastService);
}
