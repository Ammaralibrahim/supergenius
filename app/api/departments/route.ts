import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { DepartmentService } from '@/services/department.service';
import { createDepartmentSchema, listDepartmentsSchema } from '@/lib/validations/department';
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

    requirePermission(session, PERMISSIONS.DEPARTMENTS_READ);

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get('page') || '1',
      perPage: searchParams.get('perPage') || '10',
      isActive: searchParams.get('isActive') || undefined,
      search: searchParams.get('search') || undefined,
    };

    let validatedQuery;
    try {
      validatedQuery = listDepartmentsSchema.parse(query);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const filters: any = {};
    if (validatedQuery.isActive !== undefined) filters.isActive = validatedQuery.isActive;
    if (validatedQuery.search) filters.search = validatedQuery.search;

    const result = await DepartmentService.listDepartments(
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

    requirePermission(session, PERMISSIONS.DEPARTMENTS_CREATE);

    const body = await request.json();

    let validatedData;
    try {
      validatedData = createDepartmentSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const adminUser = await mongoose.model('User').findById(session.userId);
    const department = await DepartmentService.createDepartment(validatedData, adminUser);

    return apiSuccess({ department }, 'تم إنشاء القسم بنجاح', 201);
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}