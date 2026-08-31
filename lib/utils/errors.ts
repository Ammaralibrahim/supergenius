import { NextResponse } from 'next/server';
import { apiError } from './api-response';
import { logger } from './logger';

export function handleError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return apiError(error.message, error.status, error.code);
  }

  if (error instanceof Error) {
    logger.error('Unhandled error:', error);
    return apiError('حدث خطأ غير متوقع', 500, 'INTERNAL_ERROR');
  }

  logger.error('Unknown error:', error);
  return apiError('حدث خطأ غير متوقع', 500, 'INTERNAL_ERROR');
}

export class AppError extends Error {
  constructor(
    message: string,
    public status: number = 400,
    public code?: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}