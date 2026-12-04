import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Rol } from '../models';
import { AuthService } from '../services/auth.service';

export function roleGuard(roles: Rol[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.usuario();
    if (!user) {
      return router.createUrlTree(['/login']);
    }
    if (!roles.includes(user.rol)) {
      return router.createUrlTree([auth.rutaInicio(user.rol)]);
    }
    return true;
  };
}

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.usuario();
  return user ? true : router.createUrlTree(['/login']);
};
