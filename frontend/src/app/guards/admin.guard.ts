import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const adminGuard: CanActivateFn = () => {
  let role = '';
  try { role = JSON.parse(localStorage.getItem('author-user') ?? '{}').role ?? ''; } catch { role = ''; }
  return role === 'admin' || inject(Router).createUrlTree(['/login']);
};
