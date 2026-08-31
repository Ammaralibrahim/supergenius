import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { EquipmentService } from '@/services/equipment.service';
import { updateEquipmentSchema } from '@/lib/validations/equipment';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';
import { ZodError } from 'zod';
import { connectToDatabase } from '@/lib/db/mongoose';
import mongoose from 'mongoose';
import { User } from '@/models/User';
import { Equipment } from '@/models/Equipment';
import { AuditLog } from '@/models/AuditLog';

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

    requirePermission(session, PERMISSIONS.EQUIPMENT_READ);

    const equipment = await EquipmentService.getEquipmentById(params.id);

    return apiSuccess({ equipment });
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

    requirePermission(session, PERMISSIONS.EQUIPMENT_UPDATE);

    const body = await request.json();

    let validatedData;
    try {
      validatedData = updateEquipmentSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const currentUser = await User.findById(session.userId);
    if (!currentUser) {
      return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    const equipment = await EquipmentService.updateEquipment(
      params.id,
      validatedData,
      currentUser
    );

    return apiSuccess({ equipment }, 'تم تحديث المعدة بنجاح');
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

    requirePermission(session, PERMISSIONS.EQUIPMENT_DELETE);

    const currentUser = await User.findById(session.userId);
    if (!currentUser) {
      return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    const equipment = await Equipment.findById(params.id);
    
    if (!equipment) {
      return apiError('المعدة غير موجودة', 404, 'EQUIPMENT_NOT_FOUND');
    }

    equipment.isActive = false;
    await equipment.save();

    await AuditLog.create({
      user: currentUser._id,
      action: 'delete_equipment',
      entityType: 'Equipment',
      entityId: equipment._id.toString(),
      description: `حذف المعدة: ${equipment.name}`,
    });

    return apiSuccess(null, 'تم حذف المعدة بنجاح');
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}