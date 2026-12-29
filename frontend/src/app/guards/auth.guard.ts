import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const authenticated = typeof localStorage !== 'undefined' && Boolean(localStorage.getItem('author-token'));
  return authenticated || inject(Router).createUrlTree(['/login']);
};
