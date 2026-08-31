import { format, isValid, parseISO } from 'date-fns';
import { ar } from 'date-fns/locale';

export function formatDate(date: Date | string, formatStr = 'yyyy/MM/dd'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(d)) return '-';
  return format(d, formatStr, { locale: ar });
}

export function formatDateTime(date: Date | string): string {
  return formatDate(date, 'yyyy/MM/dd HH:mm');
}

export function isOverdue(dueDate: Date | string): boolean {
  const d = typeof dueDate === 'string' ? parseISO(dueDate) : dueDate;
  return isValid(d) && d < new Date();
}

export function getDaysRemaining(dueDate: Date | string): number {
  const d = typeof dueDate === 'string' ? parseISO(dueDate) : dueDate;
  if (!isValid(d)) return 0;
  const diff = d.getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfToday(): Date {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
}

export function addDays(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}