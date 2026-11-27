import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { AppointmentStatus } from '../models/models';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="status-badge" [ngClass]="'status-' + status">
      {{ label }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() status: AppointmentStatus = 'BOOKED';

  get label(): string {
    return this.status.replace('_', ' ');
  }
}
