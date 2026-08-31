export const DELAY_REASONS = {
  PART_SHORTAGE: 'part_shortage',
  WAITING_APPROVAL: 'waiting_approval',
  WAITING_EMPLOYEE: 'waiting_employee',
  WAITING_TEAM: 'waiting_team',
  WAITING_SUPPLIER: 'waiting_supplier',
  TECHNICAL_ISSUE: 'technical_issue',
  EXTERNAL_PARTY: 'external_party',
  OTHER: 'other',
} as const;

export type DelayReason = (typeof DELAY_REASONS)[keyof typeof DELAY_REASONS];

export const DELAY_REASON_LABELS: Record<DelayReason, string> = {
  [DELAY_REASONS.PART_SHORTAGE]: 'نقص قطعة غيار',
  [DELAY_REASONS.WAITING_APPROVAL]: 'بانتظار موافقة',
  [DELAY_REASONS.WAITING_EMPLOYEE]: 'بانتظار موظف',
  [DELAY_REASONS.WAITING_TEAM]: 'بانتظار فريق آخر',
  [DELAY_REASONS.WAITING_SUPPLIER]: 'بانتظار مورد',
  [DELAY_REASONS.TECHNICAL_ISSUE]: 'مشكلة فنية',
  [DELAY_REASONS.EXTERNAL_PARTY]: 'جهة خارجية',
  [DELAY_REASONS.OTHER]: 'سبب آخر',
};