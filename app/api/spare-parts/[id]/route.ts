import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { InventoryService } from '@/services/inventory.service';
import { updateSparePartSchema } from '@/lib/validations/spare-part';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';
import { ZodError } from 'zod';
import { connectToDatabase } from '@/lib/db/mongoose';
import mongoose from 'mongoose';
import { SparePart } from '@/models/SparePart';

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

    requirePermission(session, PERMISSIONS.SPARE_PARTS_READ);

    const sparePart = await InventoryService.getSparePartById(params.id);

    return apiSuccess({ sparePart });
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

    requirePermission(session, PERMISSIONS.SPARE_PARTS_UPDATE);

    const body = await request.json();

    let validatedData;
    try {
      validatedData = updateSparePartSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const currentUser = await mongoose.model('User').findById(session.userId);
    const sparePart = await InventoryService.updateSparePart(
      params.id,
      validatedData,
      currentUser
    );

    return apiSuccess({ sparePart }, 'تم تحديث قطعة الغيار بنجاح');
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

    requirePermission(session, PERMISSIONS.SPARE_PARTS_DELETE);

    const currentUser = await mongoose.model('User').findById(session.userId);
    if (!currentUser) {
      return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    const sparePart = await SparePart.findById(params.id);
    
    if (!sparePart) {
      return apiError('قطعة الغيار غير موجودة', 404, 'SPARE_PART_NOT_FOUND');
    }

    sparePart.isActive = false;
    await sparePart.save();

    await AuditLog.create({
      user: currentUser._id,
      action: 'delete_spare_part',
      entityType: 'SparePart',
      entityId: sparePart._id.toString(),
      description: `حذف قطعة الغيار: ${sparePart.name}`,
    });

    return apiSuccess(null, 'تم حذف قطعة الغيار بنجاح');
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}