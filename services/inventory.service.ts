import mongoose from 'mongoose';
import { SparePart, ISparePart } from '@/models/SparePart';
import { RequestPart, IRequestPart } from '@/models/RequestPart';
import { Request, IRequest } from '@/models/Request';
import { AppError } from '@/lib/utils/errors';
import { connectToDatabase } from '@/lib/db/mongoose';
import { AuditLog } from '@/models/AuditLog';
import { ActivityLog } from '@/models/ActivityLog';
import { IUser } from '@/models/User';
import { REQUEST_STATUS } from '@/lib/constants/request-status';
import { NotificationService } from './notification.service';

export interface CreateSparePartInput {
  partNumber: string;
  name: string;
  category: string;
  quantity: number;
  minimumStock: number;
  location?: string;
  unit: string;
  description?: string;
}

export interface UpdateSparePartInput {
  partNumber?: string;
  name?: string;
  category?: string;
  quantity?: number;
  minimumStock?: number;
  location?: string;
  unit?: string;
  description?: string;
  isActive?: boolean;
}

export interface ReserveSparePartInput {
  sparePartId: string;
  requestId: string;
  quantity: number;
}

export class InventoryService {
  static async createSparePart(input: CreateSparePartInput, currentUser: IUser): Promise<ISparePart> {
    await connectToDatabase();

    const existingPart = await SparePart.findOne({ partNumber: input.partNumber });

    if (existingPart) {
      throw new AppError('رقم القطعة مستخدم بالفعل', 400, 'SPARE_PART_EXISTS');
    }

    const sparePart = await SparePart.create(input);

    await AuditLog.create({
      user: currentUser._id,
      action: 'create_spare_part',
      entityType: 'SparePart',
      entityId: sparePart._id.toString(),
      description: `إنشاء قطعة غيار جديدة: ${sparePart.name}`,
    });

    // Check for low stock
    if (sparePart.quantity <= sparePart.minimumStock) {
      await this.notifyLowStock(sparePart);
    }

    return sparePart;
  }

  static async updateSparePart(
    sparePartId: string,
    input: UpdateSparePartInput,
    currentUser: IUser
  ): Promise<ISparePart> {
    await connectToDatabase();

    const sparePart = await SparePart.findById(sparePartId);

    if (!sparePart) {
      throw new AppError('قطعة الغيار غير موجودة', 404, 'SPARE_PART_NOT_FOUND');
    }

    if (input.partNumber && input.partNumber !== sparePart.partNumber) {
      const existingPart = await SparePart.findOne({ partNumber: input.partNumber });
      if (existingPart) {
        throw new AppError('رقم القطعة مستخدم بالفعل', 400, 'SPARE_PART_NUMBER_EXISTS');
      }
    }

    const oldQuantity = sparePart.quantity;
    Object.assign(sparePart, input);
    await sparePart.save();

    await AuditLog.create({
      user: currentUser._id,
      action: 'update_spare_part',
      entityType: 'SparePart',
      entityId: sparePart._id.toString(),
      description: `تحديث قطعة الغيار: ${sparePart.name}`,
      metadata: {
        oldQuantity,
        newQuantity: sparePart.quantity,
      },
    });

    // Check for low stock
    if (sparePart.quantity <= sparePart.minimumStock) {
      await this.notifyLowStock(sparePart);
    }

    return sparePart;
  }

  static async reserveSparePart(
    input: ReserveSparePartInput,
    currentUser: IUser
  ): Promise<IRequestPart> {
    await connectToDatabase();

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const sparePart = await SparePart.findById(input.sparePartId).session(session);

      if (!sparePart) {
        throw new AppError('قطعة الغيار غير موجودة', 404, 'SPARE_PART_NOT_FOUND');
      }

      const request = await Request.findById(input.requestId).session(session);

      if (!request) {
        throw new AppError('الطلب غير موجود', 404, 'REQUEST_NOT_FOUND');
      }

      // Check available quantity
      const availableQuantity = sparePart.quantity - sparePart.reservedQuantity;

      if (availableQuantity < input.quantity) {
        throw new AppError(
          `الكمية المطلوبة غير متوفرة. المتاح: ${availableQuantity}`,
          400,
          'INSUFFICIENT_STOCK'
        );
      }

      // Create request part
      const requestPart = await RequestPart.create(
        [
          {
            request: input.requestId,
            sparePart: input.sparePartId,
            quantity: input.quantity,
            reservedQuantity: input.quantity,
            status: 'reserved',
          },
        ],
        { session }
      );

      // Update spare part reserved quantity
      sparePart.reservedQuantity += input.quantity;
      await sparePart.save({ session });

      // Update request status if needed
      if (request.status === REQUEST_STATUS.NEW || request.status === REQUEST_STATUS.ASSIGNED) {
        request.status = REQUEST_STATUS.IN_PROGRESS;
        await request.save({ session });
      }

      // Log activity
      await ActivityLog.create(
        [
          {
            request: request._id,
            user: currentUser._id,
            action: 'reserve_part',
            description: `حجز ${input.quantity} ${sparePart.unit} من ${sparePart.name}`,
          },
        ],
        { session }
      );

      // Audit log
      await AuditLog.create(
        [
          {
            user: currentUser._id,
            action: 'reserve_spare_part',
            entityType: 'SparePart',
            entityId: sparePart._id.toString(),
            description: `حجز ${input.quantity} ${sparePart.unit} من ${sparePart.name} للطلب ${request.requestNumber}`,
          },
        ],
        { session }
      );

      await session.commitTransaction();

      // Check for low stock after reservation
      if (sparePart.quantity - sparePart.reservedQuantity <= sparePart.minimumStock) {
        await this.notifyLowStock(sparePart);
      }

      return requestPart[0];
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async issueSparePart(
    requestPartId: string,
    currentUser: IUser
  ): Promise<void> {
    await connectToDatabase();

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const requestPart = await RequestPart.findById(requestPartId).session(session);

      if (!requestPart) {
        throw new AppError('طلب القطعة غير موجود', 404, 'REQUEST_PART_NOT_FOUND');
      }

      if (requestPart.status !== 'reserved') {
        throw new AppError('القطعة غير محجوزة', 400, 'PART_NOT_RESERVED');
      }

      const sparePart = await SparePart.findById(requestPart.sparePart).session(session);

      if (!sparePart) {
        throw new AppError('قطعة الغيار غير موجودة', 404, 'SPARE_PART_NOT_FOUND');
      }

      // Reduce actual quantity
      sparePart.quantity -= requestPart.reservedQuantity;
      sparePart.reservedQuantity -= requestPart.reservedQuantity;
      await sparePart.save({ session });

      // Update request part status
      requestPart.status = 'issued';
      await requestPart.save({ session });

      // Log activity
      await ActivityLog.create(
        [
          {
            request: requestPart.request,
            user: currentUser._id,
            action: 'issue_part',
            description: `صرف ${requestPart.reservedQuantity} ${sparePart.unit} من ${sparePart.name}`,
          },
        ],
        { session }
      );

      await AuditLog.create(
        [
          {
            user: currentUser._id,
            action: 'issue_spare_part',
            entityType: 'SparePart',
            entityId: sparePart._id.toString(),
            description: `صرف ${requestPart.reservedQuantity} ${sparePart.unit} من ${sparePart.name}`,
          },
        ],
        { session }
      );

      await session.commitTransaction();

      // Check for low stock
      if (sparePart.quantity <= sparePart.minimumStock) {
        await this.notifyLowStock(sparePart);
      }
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async cancelReservation(
    requestPartId: string,
    currentUser: IUser
  ): Promise<void> {
    await connectToDatabase();

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const requestPart = await RequestPart.findById(requestPartId).session(session);

      if (!requestPart) {
        throw new AppError('طلب القطعة غير موجود', 404, 'REQUEST_PART_NOT_FOUND');
      }

      if (requestPart.status !== 'reserved') {
        throw new AppError('القطعة غير محجوزة', 400, 'PART_NOT_RESERVED');
      }

      const sparePart = await SparePart.findById(requestPart.sparePart).session(session);

      if (!sparePart) {
        throw new AppError('قطعة الغيار غير موجودة', 404, 'SPARE_PART_NOT_FOUND');
      }

      // Release reservation
      sparePart.reservedQuantity -= requestPart.reservedQuantity;
      await sparePart.save({ session });

      requestPart.status = 'cancelled';
      requestPart.reservedQuantity = 0;
      await requestPart.save({ session });

      await ActivityLog.create(
        [
          {
            request: requestPart.request,
            user: currentUser._id,
            action: 'cancel_reservation',
            description: `إلغاء حجز ${sparePart.name}`,
          },
        ],
        { session }
      );

      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async listSpareParts(page = 1, perPage = 10, filters: any = {}) {
    await connectToDatabase();

    const query: any = {};

    if (filters.category) {
      query.category = filters.category;
    }

    if (filters.isActive !== undefined) {
      query.isActive = filters.isActive;
    }

    if (filters.lowStock === 'true') {
      query.$expr = {
        $lte: ['$quantity', '$minimumStock'],
      };
    }

    if (filters.search) {
      query.$or = [
        { partNumber: { $regex: filters.search, $options: 'i' } },
        { name: { $regex: filters.search, $options: 'i' } },
        { category: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const total = await SparePart.countDocuments(query);
    const spareParts = await SparePart.find(query)
      .sort({ name: 1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    return { spareParts, total, page, perPage };
  }

  static async getSparePartById(sparePartId: string): Promise<ISparePart> {
    await connectToDatabase();

    const sparePart = await SparePart.findById(sparePartId);

    if (!sparePart) {
      throw new AppError('قطعة الغيار غير موجودة', 404, 'SPARE_PART_NOT_FOUND');
    }

    return sparePart;
  }

  static async getLowStockParts() {
    await connectToDatabase();

    return SparePart.find({
      isActive: true,
      $expr: {
        $lte: ['$quantity', '$minimumStock'],
      },
    }).sort({ quantity: 1 });
  }

  private static async notifyLowStock(sparePart: ISparePart): Promise<void> {
    const warehouseStaff = await User.find({
      role: 'warehouse_staff',
      isActive: true,
    });

    for (const staff of warehouseStaff) {
      await NotificationService.createNotification({
        user: staff._id,
        title: 'تنبيه: مخزون منخفض',
        message: `قطعة الغيار ${sparePart.name} وصلت إلى الحد الأدنى للمخزون`,
        type: 'low_stock',
      });
    }
  }
}