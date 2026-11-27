import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (open) {
      <div class="modal fade show d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.45);">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header border-bottom">
              <h5 class="modal-title fw-semibold">{{ title }}</h5>
              <button type="button" class="btn-close" (click)="cancel.emit()"></button>
            </div>
            <div class="modal-body">
              <p class="mb-0 text-secondary">{{ message }}</p>
            </div>
            <div class="modal-footer border-top">
              <button type="button" class="btn btn-light border" (click)="cancel.emit()">Cancel</button>
              <button type="button" class="btn" [ngClass]="confirmBtnClass" (click)="confirm.emit()">
                {{ confirmText }}
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() confirmText = 'Confirm';
  @Input() confirmBtnClass = 'btn-danger';
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}
