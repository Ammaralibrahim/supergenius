import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { EquipmentService } from '@/services/equipment.service';
import { createEquipmentSchema, listEquipmentSchema } from '@/lib/validations/equipment';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';
import { ZodError } from 'zod';
import { connectToDatabase } from '@/lib/db/mongoose';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    requirePermission(session, PERMISSIONS.EQUIPMENT_READ);

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get('page') || '1',
      perPage: searchParams.get('perPage') || '10',
      type: searchParams.get('type') || undefined,
      department: searchParams.get('department') || undefined,
      status: searchParams.get('status') || undefined,
      isActive: searchParams.get('isActive') || undefined,
      search: searchParams.get('search') || undefined,
    };

    let validatedQuery;
    try {
      validatedQuery = listEquipmentSchema.parse(query);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const filters: any = {};
    if (validatedQuery.type) filters.type = validatedQuery.type;
    if (validatedQuery.department) filters.department = validatedQuery.department;
    if (validatedQuery.status) filters.status = validatedQuery.status;
    if (validatedQuery.isActive !== undefined) filters.isActive = validatedQuery.isActive;
    if (validatedQuery.search) filters.search = validatedQuery.search;

    const result = await EquipmentService.listEquipment(
      validatedQuery.page,
      validatedQuery.perPage,
      filters
    );

    return apiSuccess(result);
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    requirePermission(session, PERMISSIONS.EQUIPMENT_CREATE);

    const body = await request.json();

    let validatedData;
    try {
      validatedData = createEquipmentSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const currentUser = await mongoose.model('User').findById(session.userId);
    const equipment = await EquipmentService.createEquipment(validatedData, currentUser);

    return apiSuccess({ equipment }, 'تم إنشاء المعدة بنجاح', 201);
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}