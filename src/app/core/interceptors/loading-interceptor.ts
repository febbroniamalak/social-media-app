import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { finalize } from 'rxjs';

let activeRequests = 0;
const skipList = ['/like', '/bookmark', '/follow', '/notifications/unread-count'];

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  if (skipList.some((path) => req.url.includes(path))) {
    return next(req);
  }

  const spinner = inject(NgxSpinnerService);

  activeRequests++;
  spinner.show('sample');

  return next(req).pipe(
    finalize(() => {
      activeRequests--;
      if (activeRequests === 0) {
        spinner.hide('sample');
      }
    }),
  );
};
