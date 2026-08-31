import { NextResponse } from 'next/server';
import { logger } from './logger';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  code?: string;
}

export function apiSuccess<T>(data: T, message?: string, status = 200): NextResponse {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
  };
  return NextResponse.json(response, { status });
}

export function apiError(error: string, status = 400, code?: string): NextResponse {
  const response: ApiResponse = {
    success: false,
    error,
    code,
  };
  return NextResponse.json(response, { status });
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

export function handleError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return apiError(error.message, error.status, error.code);
  }

  if (error instanceof Error) {
    logger.error('Unhandled error:', error);
    
    // لا تعرض تفاصيل الخطأ في الإنتاج
    const message = process.env.NODE_ENV === 'production' 
      ? 'حدث خطأ غير متوقع' 
      : error.message;
    
    return apiError(message, 500, 'INTERNAL_ERROR');
  }

  logger.error('Unknown error:', error);
  return apiError('حدث خطأ غير متوقع', 500, 'INTERNAL_ERROR');
}