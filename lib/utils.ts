import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string, withTime = false): string {
  const d = new Date(date);
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...(withTime
      ? {
          hour: '2-digit',
          minute: '2-digit',
        }
      : {}),
  };
  return d.toLocaleDateString('ar-SA', options);
}

export function isOverdue(dueDate: Date | string): boolean {
  const now = new Date();
  const due = new Date(dueDate);
  return due < now;
}

export function getDaysRemaining(dueDate: Date | string): number {
  const now = new Date();
  const due = new Date(dueDate);
  const diff = due.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function truncateText(text: string, length = 100): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}