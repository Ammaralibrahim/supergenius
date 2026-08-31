export * from './roles';
export * from './request-status';
export * from './priorities';
export * from './delay-reasons';

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PER_PAGE: 10,
  MAX_PER_PAGE: 100,
} as const;

export const DATE_FORMATS = {
  DISPLAY: 'yyyy/MM/dd',
  DISPLAY_TIME: 'yyyy/MM/dd HH:mm',
  API: 'yyyy-MM-dd',
} as const;

export const FILE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ],
  ALLOWED_EXTENSIONS: ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx', '.xls', '.xlsx'],
} as const;

export const APP_CONFIG = {
  NAME: 'نظام إدارة الطلبات الداخلية',
  VERSION: '1.0.0',
  COPYRIGHT: '© 2024 جميع الحقوق محفوظة',
} as const;