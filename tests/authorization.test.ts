import { describe, it, expect } from 'vitest';
import { hasPermission, hasAnyPermission, hasAllPermissions } from '@/lib/permissions';
import { PERMISSIONS } from '@/lib/permissions/constants';
import { ROLES } from '@/lib/constants/roles';

describe('Authorization', () => {
  const createSession = (role: string) => ({
    userId: 'test-user-id',
    username: 'testuser',
    role,
    name: 'Test User',
    email: 'test@example.com',
  });

  describe('hasPermission', () => {
    it('should return false for null session', () => {
      expect(hasPermission(null, PERMISSIONS.USERS_READ)).toBe(false);
    });

    it('should return true for system admin with all permissions', () => {
      const session = createSession(ROLES.SYSTEM_ADMIN);
      expect(hasPermission(session, PERMISSIONS.USERS_READ)).toBe(true);
      expect(hasPermission(session, PERMISSIONS.REQUESTS_DELETE)).toBe(true);
      expect(hasPermission(session, PERMISSIONS.AUDIT_LOGS_READ)).toBe(true);
    });

    it('should return false for employee without permission', () => {
      const session = createSession(ROLES.EMPLOYEE);
      expect(hasPermission(session, PERMISSIONS.USERS_DELETE)).toBe(false);
      expect(hasPermission(session, PERMISSIONS.DEPARTMENTS_DELETE)).toBe(false);
    });

    it('should return true for employee with basic permissions', () => {
      const session = createSession(ROLES.EMPLOYEE);
      expect(hasPermission(session, PERMISSIONS.REQUESTS_READ)).toBe(true);
      expect(hasPermission(session, PERMISSIONS.REQUESTS_CREATE)).toBe(true);
    });

    it('should return correct permissions for warehouse staff', () => {
      const session = createSession(ROLES.WAREHOUSE_STAFF);
      expect(hasPermission(session, PERMISSIONS.SPARE_PARTS_READ)).toBe(true);
      expect(hasPermission(session, PERMISSIONS.SPARE_PARTS_RESERVE)).toBe(true);
      expect(hasPermission(session, PERMISSIONS.USERS_READ)).toBe(false);
    });
  });

  describe('hasAnyPermission', () => {
    it('should return true if user has at least one permission', () => {
      const session = createSession(ROLES.EMPLOYEE);
      expect(
        hasAnyPermission(session, [
          PERMISSIONS.REQUESTS_READ,
          PERMISSIONS.USERS_DELETE,
        ])
      ).toBe(true);
    });

    it('should return false if user has none of the permissions', () => {
      const session = createSession(ROLES.VIEWER);
      expect(
        hasAnyPermission(session, [
          PERMISSIONS.USERS_DELETE,
          PERMISSIONS.DEPARTMENTS_DELETE,
        ])
      ).toBe(false);
    });
  });

  describe('hasAllPermissions', () => {
    it('should return true if user has all permissions', () => {
      const session = createSession(ROLES.SYSTEM_ADMIN);
      expect(
        hasAllPermissions(session, [
          PERMISSIONS.USERS_READ,
          PERMISSIONS.REQUESTS_READ,
          PERMISSIONS.AUDIT_LOGS_READ,
        ])
      ).toBe(true);
    });

    it('should return false if user is missing any permission', () => {
      const session = createSession(ROLES.EMPLOYEE);
      expect(
        hasAllPermissions(session, [
          PERMISSIONS.REQUESTS_READ,
          PERMISSIONS.USERS_DELETE,
        ])
      ).toBe(false);
    });
  });
});