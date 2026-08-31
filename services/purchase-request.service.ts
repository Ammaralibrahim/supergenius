import { PurchaseRequest, IPurchaseRequest } from '@/models/PurchaseRequest';
import { SparePart } from '@/models/SparePart';
import { AppError } from '@/lib/utils/errors';
import { connectToDatabase } from '@/lib/db/mongoose';
import { AuditLog } from '@/models/AuditLog';
import { IUser } from '@/models/User';
import { generatePurchaseRequestNumber } from '@/lib/utils/request-number';
import { NotificationService } from './notification.service';

export interface CreatePurchaseRequestInput {
  sparePart: string;
  quantity: number;
  relatedRequest?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  notes?: string;
}

export interface UpdatePurchaseRequestInput {
  status?: 'new' | 'under_review' | 'approved' | 'rejected' | 'ordered' | 'received' | 'closed';
  priority?: 'low' | 'medium' | 'high' | 'critical';
  notes?: string;
}

export class PurchaseRequestService {
  static async createPurchaseRequest(
    input: CreatePurchaseRequestInput,
    currentUser: IUser
  ): Promise<IPurchaseRequest> {
    await connectToDatabase();

    const sparePart = await SparePart.findById(input.sparePart);

    if (!sparePart) {
      throw new AppError('قطعة الغيار غير موجودة', 404, 'SPARE_PART_NOT_FOUND');
    }

    const requestNumber = await generatePurchaseRequestNumber();

    const purchaseRequest = await PurchaseRequest.create({
      requestNumber,
      sparePart: input.sparePart,
      quantity: input.quantity,
      relatedRequest: input.relatedRequest,
      createdBy: currentUser._id,
      status: 'new',
      priority: input.priority,
      notes: input.notes,
    });

    await AuditLog.create({
      user: currentUser._id,
      action: 'create_purchase_request',
      entityType: 'PurchaseRequest',
      entityId: purchaseRequest._id.toString(),
      description: `إنشاء طلب شراء: ${purchaseRequest.requestNumber}`,
    });

    // Notify facility managers
    const facilityManagers = await User.find({
      role: 'facility_manager',
      isActive: true,
    });

    for (const manager of facilityManagers) {
      await NotificationService.createNotification({
        user: manager._id,
        title: 'طلب شراء جديد',
        message: `تم إنشاء طلب شراء جديد: ${purchaseRequest.requestNumber}`,
        type: 'purchase_request',
        relatedPurchaseRequest: purchaseRequest._id,
      });
    }

    return purchaseRequest;
  }

  static async updatePurchaseRequest(
    purchaseRequestId: string,
    input: UpdatePurchaseRequestInput,
    currentUser: IUser
  ): Promise<IPurchaseRequest> {
    await connectToDatabase();

    const purchaseRequest = await PurchaseRequest.findById(purchaseRequestId);

    if (!purchaseRequest) {
      throw new AppError('طلب الشراء غير موجود', 404, 'PURCHASE_REQUEST_NOT_FOUND');
    }

    Object.assign(purchaseRequest, input);
    await purchaseRequest.save();

    await AuditLog.create({
      user: currentUser._id,
      action: 'update_purchase_request',
      entityType: 'PurchaseRequest',
      entityId: purchaseRequest._id.toString(),
      description: `تحديث طلب الشراء: ${purchaseRequest.requestNumber}`,
    });

    return purchaseRequest;
  }

  static async listPurchaseRequests(page = 1, perPage = 10, filters: any = {}) {
    await connectToDatabase();

    const query: any = {};

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.priority) {
      query.priority = filters.priority;
    }

    if (filters.search) {
      query.$or = [
        { requestNumber: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const total = await PurchaseRequest.countDocuments(query);
    const purchaseRequests = await PurchaseRequest.find(query)
      .populate('sparePart', 'partNumber name')
      .populate('relatedRequest', 'requestNumber title')
      .populate('createdBy', 'name username')
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    return { purchaseRequests, total, page, perPage };
  }

  static async getPurchaseRequestById(purchaseRequestId: string): Promise<IPurchaseRequest> {
    await connectToDatabase();

    const purchaseRequest = await PurchaseRequest.findById(purchaseRequestId)
      .populate('sparePart', 'partNumber name category unit')
      .populate('relatedRequest', 'requestNumber title')
      .populate('createdBy', 'name username email');

    if (!purchaseRequest) {
      throw new AppError('طلب الشراء غير موجود', 404, 'PURCHASE_REQUEST_NOT_FOUND');
    }

    return purchaseRequest;
  }
}