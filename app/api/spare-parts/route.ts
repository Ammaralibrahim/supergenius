import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { InventoryService } from '@/services/inventory.service';
import { createSparePartSchema, listSparePartsSchema } from '@/lib/validations/spare-part';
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

    requirePermission(session, PERMISSIONS.SPARE_PARTS_READ);

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get('page') || '1',
      perPage: searchParams.get('perPage') || '10',
      category: searchParams.get('category') || undefined,
      isActive: searchParams.get('isActive') || undefined,
      lowStock: searchParams.get('lowStock') || undefined,
      search: searchParams.get('search') || undefined,
    };

    let validatedQuery;
    try {
      validatedQuery = listSparePartsSchema.parse(query);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const filters: any = {};
    if (validatedQuery.category) filters.category = validatedQuery.category;
    if (validatedQuery.isActive !== undefined) filters.isActive = validatedQuery.isActive;
    if (validatedQuery.lowStock) filters.lowStock = validatedQuery.lowStock;
    if (validatedQuery.search) filters.search = validatedQuery.search;

    const result = await InventoryService.listSpareParts(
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

    requirePermission(session, PERMISSIONS.SPARE_PARTS_CREATE);

    const body = await request.json();

    let validatedData;
    try {
      validatedData = createSparePartSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const currentUser = await mongoose.model('User').findById(session.userId);
    const sparePart = await InventoryService.createSparePart(validatedData, currentUser);

    return apiSuccess({ sparePart }, 'تم إنشاء قطعة الغيار بنجاح', 201);
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}