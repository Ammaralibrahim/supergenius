import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/services/auth.service';
import { loginSchema } from '@/lib/validations/auth';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { rateLimit } from '@/lib/utils/rate-limit';
import { setSessionCookie } from '@/lib/auth/auth';
import { ZodError } from 'zod';
import { connectToDatabase } from '@/lib/db/mongoose';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResponse = rateLimit(request, 5, 60 * 1000);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    await connectToDatabase();

    const body = await request.json();
    
    let validatedData;
    try {
      validatedData = loginSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const ipAddress = request.headers.get('x-forwarded-for') || undefined;
    const userAgent = request.headers.get('user-agent') || undefined;

    const { user, token } = await AuthService.login(
      validatedData,
      ipAddress,
      userAgent
    );

    // Set session cookie
    const response = apiSuccess(
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          username: user.username,
          role: user.role,
          department: user.department,
        },
      },
      'تم تسجيل الدخول بنجاح'
    );

    response.cookies.set('session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 8 * 60 * 60,
      path: '/',
    });

    return response;
  } catch (error) {
    return handleError(error);
  }
}