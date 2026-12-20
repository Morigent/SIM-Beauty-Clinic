import { ROUTES } from '../config/site';
import type { UserRole } from '../types/clinic';

export function resolveAuthRedirect(role: UserRole, next: string | null): string {
  if (next === 'janji') {
    return role === 'admin' ? ROUTES.admin : ROUTES.appointment;
  }
  if (next && next.startsWith('/') && !next.startsWith('//')) {
    return next;
  }
  return role === 'admin' ? ROUTES.admin : ROUTES.home;
}
