'use client';

import { useAuthStore } from '@/stores/use-auth-store';
import { hasPermission, hasAnyPermission, hasAllPermissions } from '@/lib/permissions';

export function usePermissions() {
  const { user } = useAuthStore();

  const session = user
    ? {
        userId: user.id,
        username: user.username,
        role: user.role,
        name: user.name,
        email: user.email,
        department: user.department,
      }
    : null;

  return {
    hasPermission: (permission: string) => hasPermission(session, permission),
    hasAnyPermission: (permissions: string[]) =>
      hasAnyPermission(session, permissions),
    hasAllPermissions: (permissions: string[]) =>
      hasAllPermissions(session, permissions),
  };
}