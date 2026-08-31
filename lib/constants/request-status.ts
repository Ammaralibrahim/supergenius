export const REQUEST_STATUS = {
  NEW: 'new',
  ASSIGNED: 'assigned',
  IN_PROGRESS: 'in_progress',
  WAITING_PART: 'waiting_part',
  WAITING_APPROVAL: 'waiting_approval',
  WAITING_EXTERNAL: 'waiting_external',
  STOPPED: 'stopped',
  COMPLETED: 'completed',
  CLOSED: 'closed',
  REJECTED: 'rejected',
} as const;

export type RequestStatus = (typeof REQUEST_STATUS)[keyof typeof REQUEST_STATUS];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  [REQUEST_STATUS.NEW]: 'جديد',
  [REQUEST_STATUS.ASSIGNED]: 'تم التعيين',
  [REQUEST_STATUS.IN_PROGRESS]: 'قيد التنفيذ',
  [REQUEST_STATUS.WAITING_PART]: 'بانتظار قطعة غيار',
  [REQUEST_STATUS.WAITING_APPROVAL]: 'بانتظار موافقة',
  [REQUEST_STATUS.WAITING_EXTERNAL]: 'بانتظار جهة خارجية',
  [REQUEST_STATUS.STOPPED]: 'متوقف',
  [REQUEST_STATUS.COMPLETED]: 'مكتمل',
  [REQUEST_STATUS.CLOSED]: 'مغلق',
  [REQUEST_STATUS.REJECTED]: 'مرفوض',
};

export const REQUEST_STATUS_COLORS: Record<RequestStatus, string> = {
  [REQUEST_STATUS.NEW]: 'bg-blue-100 text-blue-800',
  [REQUEST_STATUS.ASSIGNED]: 'bg-purple-100 text-purple-800',
  [REQUEST_STATUS.IN_PROGRESS]: 'bg-yellow-100 text-yellow-800',
  [REQUEST_STATUS.WAITING_PART]: 'bg-orange-100 text-orange-800',
  [REQUEST_STATUS.WAITING_APPROVAL]: 'bg-indigo-100 text-indigo-800',
  [REQUEST_STATUS.WAITING_EXTERNAL]: 'bg-cyan-100 text-cyan-800',
  [REQUEST_STATUS.STOPPED]: 'bg-red-100 text-red-800',
  [REQUEST_STATUS.COMPLETED]: 'bg-green-100 text-green-800',
  [REQUEST_STATUS.CLOSED]: 'bg-gray-100 text-gray-800',
  [REQUEST_STATUS.REJECTED]: 'bg-red-100 text-red-800',
};