import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { RequestService } from '@/services/request.service';
import { InventoryService } from '@/services/inventory.service';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';
import { connectToDatabase } from '@/lib/db/mongoose';
import mongoose from 'mongoose';
import { RequestPart } from '@/models/RequestPart';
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

    requirePermission(session, PERMISSIONS.REQUESTS_READ);

    const parts = await RequestPart.find({ request: params.id })
      .populate('sparePart', 'partNumber name category unit quantity reservedQuantity minimumStock')
      .sort({ createdAt: -1 });

    return apiSuccess({ parts });
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}