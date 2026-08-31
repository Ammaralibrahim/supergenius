import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { RequestService } from '@/services/request.service';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';
import { connectToDatabase } from '@/lib/db/mongoose';
import mongoose from 'mongoose';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    requirePermission(session, PERMISSIONS.REQUESTS_READ);

    const currentUser = await mongoose.model('User').findById(session.userId);
    if (!currentUser) {
      return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    const activity = await RequestService.getRequestActivity(params.id, currentUser);

    return apiSuccess({ activity });
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}