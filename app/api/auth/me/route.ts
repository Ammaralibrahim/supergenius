import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { UserService } from '@/services/user.service';
import { connectToDatabase } from '@/lib/db/mongoose';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    const user = await UserService.getUserById(session.userId);

    return apiSuccess({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        department: user.department,
        position: user.position,
        phone: user.phone,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    return handleError(error);
  }
}