import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { PurchaseRequestService } from '@/services/purchase-request.service';
import { createPurchaseRequestSchema, listPurchaseRequestsSchema } from '@/lib/validations/purchase-request';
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

    requirePermission(session, PERMISSIONS.PURCHASE_REQUESTS_READ);

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get('page') || '1',
      perPage: searchParams.get('perPage') || '10',
      status: searchParams.get('status') || undefined,
      priority: searchParams.get('priority') || undefined,
      search: searchParams.get('search') || undefined,
    };

    let validatedQuery;
    try {
      validatedQuery = listPurchaseRequestsSchema.parse(query);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const filters: any = {};
    if (validatedQuery.status) filters.status = validatedQuery.status;
    if (validatedQuery.priority) filters.priority = validatedQuery.priority;
    if (validatedQuery.search) filters.search = validatedQuery.search;

    const result = await PurchaseRequestService.listPurchaseRequests(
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

    requirePermission(session, PERMISSIONS.PURCHASE_REQUESTS_CREATE);

    const body = await request.json();

    let validatedData;
    try {
      validatedData = createPurchaseRequestSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const currentUser = await mongoose.model('User').findById(session.userId);
    const purchaseRequest = await PurchaseRequestService.createPurchaseRequest(
      validatedData,
      currentUser
    );

    return apiSuccess({ purchaseRequest }, 'تم إنشاء طلب الشراء بنجاح', 201);
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}