export const PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
} as const;

export type Priority = (typeof PRIORITIES)[keyof typeof PRIORITIES];

export const PRIORITY_LABELS: Record<Priority, string> = {
  [PRIORITIES.LOW]: 'منخفضة',
  [PRIORITIES.MEDIUM]: 'متوسطة',
  [PRIORITIES.HIGH]: 'عالية',
  [PRIORITIES.CRITICAL]: 'حرجة',
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  [PRIORITIES.LOW]: 'bg-gray-100 text-gray-800',
  [PRIORITIES.MEDIUM]: 'bg-blue-100 text-blue-800',
  [PRIORITIES.HIGH]: 'bg-orange-100 text-orange-800',
  [PRIORITIES.CRITICAL]: 'bg-red-100 text-red-800',
};