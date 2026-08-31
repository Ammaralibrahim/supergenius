import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { PurchaseRequestService } from '@/services/purchase-request.service';
import { updatePurchaseRequestSchema } from '@/lib/validations/purchase-request';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';
import { ZodError } from 'zod';
import { connectToDatabase } from '@/lib/db/mongoose';
import mongoose from 'mongoose';
import { PurchaseRequest } from '@/models/PurchaseRequest';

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

    requirePermission(session, PERMISSIONS.PURCHASE_REQUESTS_READ);

    const purchaseRequest = await PurchaseRequestService.getPurchaseRequestById(params.id);

    return apiSuccess({ purchaseRequest });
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

    requirePermission(session, PERMISSIONS.PURCHASE_REQUESTS_UPDATE);

    const body = await request.json();

    let validatedData;
    try {
      validatedData = updatePurchaseRequestSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return apiError(error.errors[0].message, 400, 'VALIDATION_ERROR');
      }
      throw error;
    }

    const currentUser = await mongoose.model('User').findById(session.userId);
    const purchaseRequest = await PurchaseRequestService.updatePurchaseRequest(
      params.id,
      validatedData,
      currentUser
    );

    return apiSuccess({ purchaseRequest }, 'تم تحديث طلب الشراء بنجاح');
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

    requirePermission(session, PERMISSIONS.PURCHASE_REQUESTS_DELETE);

    const currentUser = await mongoose.model('User').findById(session.userId);
    if (!currentUser) {
      return apiError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    const purchaseRequest = await PurchaseRequest.findById(params.id);
    
    if (!purchaseRequest) {
      return apiError('طلب الشراء غير موجود', 404, 'PURCHASE_REQUEST_NOT_FOUND');
    }

    await PurchaseRequest.deleteOne({ _id: params.id });

    await AuditLog.create({
      user: currentUser._id,
      action: 'delete_purchase_request',
      entityType: 'PurchaseRequest',
      entityId: params.id,
      description: `حذف طلب الشراء: ${purchaseRequest.requestNumber}`,
    });

    return apiSuccess(null, 'تم حذف طلب الشراء بنجاح');
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}