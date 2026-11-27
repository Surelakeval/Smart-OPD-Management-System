import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (totalPages > 1) {
      <div class="d-flex flex-wrap justify-content-between align-items-center mt-3 gap-2">
        <small class="text-muted">
          Showing page {{ page + 1 }} of {{ totalPages }} ({{ totalElements }} total)
        </small>
        <nav>
          <ul class="pagination pagination-sm mb-0">
            <li class="page-item" [class.disabled]="page === 0">
              <button class="page-link" (click)="goTo(page - 1)" [disabled]="page === 0">Previous</button>
            </li>
            @for (p of pages; track p) {
              <li class="page-item" [class.active]="p === page">
                <button class="page-link" (click)="goTo(p)">{{ p + 1 }}</button>
              </li>
            }
            <li class="page-item" [class.disabled]="page >= totalPages - 1">
              <button class="page-link" (click)="goTo(page + 1)" [disabled]="page >= totalPages - 1">Next</button>
            </li>
          </ul>
        </nav>
      </div>
    }
  `
})
export class PaginationComponent {
  @Input() page = 0;
  @Input() totalPages = 0;
  @Input() totalElements = 0;
  @Output() pageChange = new EventEmitter<number>();

  get pages(): number[] {
    const start = Math.max(0, this.page - 2);
    const end = Math.min(this.totalPages - 1, this.page + 2);
    const arr: number[] = [];
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  }

  goTo(p: number): void {
    if (p >= 0 && p < this.totalPages && p !== this.page) {
      this.pageChange.emit(p);
    }
  }
}
