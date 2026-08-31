import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { AuthService } from '@/services/auth.service';
import { changePasswordSchema } from '@/lib/validations/auth';
import { ZodError } from 'zod';
import { connectToDatabase } from '@/lib/db/mongoose';

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    const body = await request.json();

    let validatedData;
    try {
      validatedData = changePasswordSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    await AuthService.changePassword(
      session.userId,
      validatedData.currentPassword,
      validatedData.newPassword
    );

    return apiSuccess(null, 'تم تغيير كلمة المرور بنجاح');
  } catch (error) {
    return handleError(error);
  }
}