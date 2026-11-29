import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastr = inject(ToastrService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      toastr.error(err.error?.message ?? 'Something went wrong...', 'social');

      if (
        err.status === 401 &&
        !req.url.includes('/change-password') &&
        localStorage.getItem('socialToken')
      ) {
        localStorage.removeItem('socialToken');
        localStorage.removeItem('socialUser');
        router.navigate(['/login']);
      }

      return throwError(() => err);
    }),
  );
};
