import { NextRequest, NextResponse } from 'next/server';
import { apiError } from './api-response';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

export function rateLimit(
  request: NextRequest,
  limit: number = 5,
  windowMs: number = 60 * 1000
): NextResponse | null {
  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  const key = `${ip}:${request.nextUrl.pathname}`;
  const now = Date.now();

  const entry = store.get(key);

  if (!entry || entry.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (entry.count >= limit) {
    return apiError('تم تجاوز الحد المسموح من المحاولات. يرجى المحاولة لاحقاً', 429, 'RATE_LIMIT_EXCEEDED');
  }

  entry.count++;
  store.set(key, entry);
  return null;
}

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt < now) {
      store.delete(key);
    }
  }
}, 60 * 1000);