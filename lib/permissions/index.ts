import { SessionPayload } from '@/lib/auth/auth';
import { ROLE_PERMISSIONS, Role } from '@/lib/constants/roles';
import { PERMISSIONS, Permission } from './constants';

export function hasPermission(
  session: SessionPayload | null,
  permission: Permission | string
): boolean {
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

export function hasAnyPermission(
  session: SessionPayload | null,
  permissions: Array<Permission | string>
): boolean {
  return permissions.some((permission) => hasPermission(session, permission));
}

export function hasAllPermissions(
  session: SessionPayload | null,
  permissions: Array<Permission | string>
): boolean {
  return permissions.every((permission) => hasPermission(session, permission));
}

export function requirePermission(
  session: SessionPayload | null,
  permission: Permission | string
): void {
  if (!hasPermission(session, permission)) {
    throw new Error('FORBIDDEN');
  }
}

export function requireAnyPermission(
  session: SessionPayload | null,
  permissions: Array<Permission | string>
): void {
  if (!hasAnyPermission(session, permissions)) {
    throw new Error('FORBIDDEN');
  }
}

export { PERMISSIONS };