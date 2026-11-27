import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, throwError } from 'rxjs';
import { LoadingService } from '../services/loading.service';
import { ToastService } from '../services/toast.service';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const loading = inject(LoadingService);
  const toast = inject(ToastService);

  loading.start();

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      let message = 'An unexpected error occurred';
      if (err.error?.message) {
        message = err.error.message;
      } else if (err.status === 0) {
        message = 'Cannot connect to backend server (http://localhost:8080)';
      } else if (err.message) {
        message = err.message;
      }
      toast.error(message);
      return throwError(() => err);
    }),
    finalize(() => loading.stop())
  );
};
