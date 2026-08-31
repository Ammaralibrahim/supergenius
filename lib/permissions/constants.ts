export const PERMISSIONS = {
  // Users
  USERS_READ: 'users:read',
  USERS_CREATE: 'users:create',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',

  // Departments
  DEPARTMENTS_READ: 'departments:read',
  DEPARTMENTS_CREATE: 'departments:create',
  DEPARTMENTS_UPDATE: 'departments:update',
  DEPARTMENTS_DELETE: 'departments:delete',

  // Requests
  REQUESTS_READ: 'requests:read',
  REQUESTS_CREATE: 'requests:create',
  REQUESTS_UPDATE: 'requests:update',
  REQUESTS_DELETE: 'requests:delete',
  REQUESTS_ASSIGN: 'requests:assign',
  REQUESTS_CHANGE_STATUS: 'requests:change-status',

  // Equipment
  EQUIPMENT_READ: 'equipment:read',
  EQUIPMENT_CREATE: 'equipment:create',
  EQUIPMENT_UPDATE: 'equipment:update',
  EQUIPMENT_DELETE: 'equipment:delete',

  // Spare Parts
  SPARE_PARTS_READ: 'spare-parts:read',
  SPARE_PARTS_CREATE: 'spare-parts:create',
  SPARE_PARTS_UPDATE: 'spare-parts:update',
  SPARE_PARTS_DELETE: 'spare-parts:delete',
  SPARE_PARTS_RESERVE: 'spare-parts:reserve',

  // Purchase Requests
  PURCHASE_REQUESTS_READ: 'purchase-requests:read',
  PURCHASE_REQUESTS_CREATE: 'purchase-requests:create',
  PURCHASE_REQUESTS_UPDATE: 'purchase-requests:update',
  PURCHASE_REQUESTS_APPROVE: 'purchase-requests:approve',
  PURCHASE_REQUESTS_DELETE: 'purchase-requests:delete',

  // Reports
  REPORTS_READ: 'reports:read',

  // Audit Logs
  AUDIT_LOGS_READ: 'audit-logs:read',

  // Notifications
  NOTIFICATIONS_READ: 'notifications:read',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];