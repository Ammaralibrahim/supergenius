import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { NotificationService } from '@/services/notification.service';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';
import { connectToDatabase } from '@/lib/db/mongoose';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    requirePermission(session, PERMISSIONS.NOTIFICATIONS_READ);

    await NotificationService.markAsRead(params.id, session.userId);

    return apiSuccess(null, 'تم تحديد الإشعار كمقروء');
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    await NotificationService.deleteNotification(params.id, session.userId);

    return apiSuccess(null, 'تم حذف الإشعار بنجاح');
  } catch (error) {
    return handleError(error);
  }
}