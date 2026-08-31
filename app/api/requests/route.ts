import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { RequestService } from '@/services/request.service';
import { createRequestSchema, listRequestsSchema } from '@/lib/validations/request';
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

    requirePermission(session, PERMISSIONS.REQUESTS_READ);

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get('page') || '1',
      perPage: searchParams.get('perPage') || '10',
      status: searchParams.get('status') || undefined,
      priority: searchParams.get('priority') || undefined,
      department: searchParams.get('department') || undefined,
      assignedTo: searchParams.get('assignedTo') || undefined,
      search: searchParams.get('search') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
    };

    let validatedQuery;
    try {
      validatedQuery = listRequestsSchema.parse(query);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const currentUser = await mongoose.model('User').findById(session.userId);
    if (!currentUser) {
      return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    const filters: any = {};
    if (validatedQuery.status) filters.status = validatedQuery.status;
    if (validatedQuery.priority) filters.priority = validatedQuery.priority;
    if (validatedQuery.department) filters.department = validatedQuery.department;
    if (validatedQuery.assignedTo) filters.assignedTo = validatedQuery.assignedTo;
    if (validatedQuery.search) filters.search = validatedQuery.search;
    if (validatedQuery.dateFrom) filters.dateFrom = validatedQuery.dateFrom;
    if (validatedQuery.dateTo) filters.dateTo = validatedQuery.dateTo;

    const result = await RequestService.listRequests(
      validatedQuery.page,
      validatedQuery.perPage,
      filters,
      currentUser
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

    requirePermission(session, PERMISSIONS.REQUESTS_CREATE);

    const body = await request.json();

    let validatedData;
    try {
      validatedData = createRequestSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const currentUser = await mongoose.model('User').findById(session.userId);
    if (!currentUser) {
      return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    const requestData = await RequestService.createRequest(validatedData, currentUser);

    return apiSuccess({ request: requestData }, 'تم إنشاء الطلب بنجاح', 201);
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}