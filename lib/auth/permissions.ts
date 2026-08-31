import { SessionPayload } from './auth';
import { ROLE_PERMISSIONS, Role } from '@/lib/constants/roles';

export function hasPermission(session: SessionPayload | null, permission: string): boolean {
  if (!session) {
    return false;
  }

  const role = session.role as Role;
  const permissions = ROLE_PERMISSIONS[role];

  if (!permissions) {
    return false;
  }

  return permissions.includes(permission);
}

export function hasAnyPermission(session: SessionPayload | null, permissions: string[]): boolean {
  return permissions.some((permission) => hasPermission(session, permission));
}

export function hasAllPermissions(session: SessionPayload | null, permissions: string[]): boolean {
  return permissions.every((permission) => hasPermission(session, permission));
}

export function requirePermission(session: SessionPayload | null, permission: string): void {
  if (!hasPermission(session, permission)) {
    throw new Error('ليس لديك صلاحية للقيام بهذا الإجراء');
  }
}