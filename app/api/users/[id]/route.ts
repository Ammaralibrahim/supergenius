import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { UserService } from '@/services/user.service';
import { updateUserSchema } from '@/lib/validations/user';
import { resetPasswordSchema } from '@/lib/validations/auth';
import { AuthService } from '@/services/auth.service';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';
import { ZodError } from 'zod';
import { connectToDatabase } from '@/lib/db/mongoose';
import mongoose from 'mongoose';
import { User } from '@/models/User';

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

    requirePermission(session, PERMISSIONS.USERS_READ);

    const user = await UserService.getUserById(params.id);

    return apiSuccess({ user });
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    requirePermission(session, PERMISSIONS.USERS_UPDATE);

    const body = await request.json();

    let validatedData;
    try {
      validatedData = updateUserSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const adminUser = await User.findById(session.userId);
    if (!adminUser) {
      return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    const user = await UserService.updateUser(params.id, validatedData, adminUser);

    return apiSuccess({ user }, 'تم تحديث المستخدم بنجاح');
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}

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

    requirePermission(session, PERMISSIONS.USERS_UPDATE);

    const body = await request.json();

    if (body.action === 'deactivate') {
      const adminUser = await User.findById(session.userId);
      if (!adminUser) {
        return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
      }
      await UserService.deactivateUser(params.id, adminUser);
      return apiSuccess(null, 'تم تعطيل المستخدم بنجاح');
    }

    if (body.action === 'activate') {
      const adminUser = await User.findById(session.userId);
      if (!adminUser) {
        return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
      }
      await UserService.activateUser(params.id, adminUser);
      return apiSuccess(null, 'تم تفعيل المستخدم بنجاح');
    }

    if (body.action === 'reset-password') {
      let validatedData;
      try {
        validatedData = resetPasswordSchema.parse(body);
      } catch (error) {
        if (error instanceof ZodError) {
          return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
        }
        throw error;
      }

      const adminUser = await User.findById(session.userId);
      if (!adminUser) {
        return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
      }
      await AuthService.resetPassword(params.id, validatedData.newPassword, adminUser);
      return apiSuccess(null, 'تم إعادة تعيين كلمة المرور بنجاح');
    }

    return apiError('إجراء غير صالح', 400, 'INVALID_ACTION');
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

    requirePermission(session, PERMISSIONS.USERS_DELETE);

    const adminUser = await User.findById(session.userId);
    if (!adminUser) {
      return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    // Soft delete - deactivate user
    await UserService.deactivateUser(params.id, adminUser);

    return apiSuccess(null, 'تم حذف المستخدم بنجاح');
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}