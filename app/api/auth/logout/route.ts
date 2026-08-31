import { NextRequest } from 'next/server';
import { apiSuccess, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { AuditService } from '@/services/audit.service';
import { connectToDatabase } from '@/lib/db/mongoose';

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (session) {
      await AuditService.log(
        session.userId as any,
        'logout',
        'User',
        session.userId,
        `تسجيل خروج المستخدم ${session.name}`
      );
    }

    const response = apiSuccess(null, 'تم تسجيل الخروج بنجاح');
    response.cookies.delete('session');

    return response;
  } catch (error) {
    return handleError(error);
  }
}