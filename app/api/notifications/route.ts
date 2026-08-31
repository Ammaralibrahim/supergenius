import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { NotificationService } from '@/services/notification.service';
import { listNotificationsSchema } from '@/lib/validations/notification';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';
import { ZodError } from 'zod';
import { connectToDatabase } from '@/lib/db/mongoose';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    requirePermission(session, PERMISSIONS.NOTIFICATIONS_READ);

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get('page') || '1',
      perPage: searchParams.get('perPage') || '20',
    };

    let validatedQuery;
    try {
      validatedQuery = listNotificationsSchema.parse(query);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const result = await NotificationService.listNotifications(
      session.userId,
      validatedQuery.page,
      validatedQuery.perPage
    );

    const unreadCount = await NotificationService.getUnreadCount(session.userId);

    return apiSuccess({ ...result, unreadCount });
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    const body = await request.json();

    if (body.action === 'mark-all-read') {
      await NotificationService.markAllAsRead(session.userId);
      return apiSuccess(null, 'تم تحديد جميع الإشعارات كمقروءة');
    }

    return apiError('إجراء غير صالح', 400, 'INVALID_ACTION');
  } catch (error) {
    return handleError(error);
  }
}