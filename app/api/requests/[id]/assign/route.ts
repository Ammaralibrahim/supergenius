import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { RequestService } from '@/services/request.service';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';
import { connectToDatabase } from '@/lib/db/mongoose';
import mongoose from 'mongoose';
import { z } from 'zod';
import { ZodError } from 'zod';

const assignSchema = z.object({
  assignedTo: z.string().min(1, 'المستخدم مطلوب'),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    requirePermission(session, PERMISSIONS.REQUESTS_ASSIGN);

    const body = await request.json();

    let validatedData;
    try {
      validatedData = assignSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const currentUser = await mongoose.model('User').findById(session.userId);
    if (!currentUser) {
      return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    const requestData = await RequestService.updateRequest(
      params.id,
      { assignedTo: validatedData.assignedTo },
      currentUser
    );

    return apiSuccess({ request: requestData }, 'تم تعيين الطلب بنجاح');
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}