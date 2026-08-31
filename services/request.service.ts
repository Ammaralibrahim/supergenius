import mongoose from 'mongoose';
import { Request, IRequest } from '@/models/Request';
import { User, IUser } from '@/models/User';
import { ActivityLog } from '@/models/ActivityLog';
import { Notification } from '@/models/Notification';
import { AuditLog } from '@/models/AuditLog';
import { AppError } from '@/lib/utils/errors';
import { connectToDatabase } from '@/lib/db/mongoose';
import { generateRequestNumber } from '@/lib/utils/request-number';
import { REQUEST_STATUS, RequestStatus } from '@/lib/constants/request-status';
import { PRIORITIES, Priority } from '@/lib/constants/priorities';
import { DELAY_REASONS, DelayReason } from '@/lib/constants/delay-reasons';
import { NotificationService } from './notification.service';
import { AuditService } from './audit.service';

export interface CreateRequestInput {
  title: string;
  description: string;
  department: string;
  equipment?: string;
  priority: Priority;
  dueDate?: Date;
  attachments?: Array<{
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
  }>;
}

export interface UpdateRequestInput {
  title?: string;
  description?: string;
  department?: string;
  equipment?: string;
  priority?: Priority;
  status?: RequestStatus;
  assignedTo?: string;
  dueDate?: Date;
  delayReason?: DelayReason;
  delayReasonDescription?: string;
  progress?: number;
}

export class RequestService {
  static async createRequest(input: CreateRequestInput, currentUser: IUser): Promise<IRequest> {
    await connectToDatabase();

    const requestNumber = await generateRequestNumber();

    const request = await Request.create({
      requestNumber,
      title: input.title,
      description: input.description,
      department: input.department,
      equipment: input.equipment,
      priority: input.priority,
      status: REQUEST_STATUS.NEW,
      createdBy: currentUser._id,
      dueDate: input.dueDate,
      attachments: input.attachments || [],
      progress: 0,
    });

    // Log activity
    await ActivityLog.create({
      request: request._id,
      user: currentUser._id,
      action: 'request_created',
      description: `إنشاء الطلب ${request.requestNumber}`,
      newValue: REQUEST_STATUS.NEW,
    });

    // Audit log
    await AuditService.log(
      currentUser._id,
      'create_request',
      'Request',
      request._id.toString(),
      `إنشاء طلب جديد: ${request.requestNumber}`
    );

    // Notify department manager if exists
    const departmentManagers = await User.find({
      department: input.department,
      role: 'department_manager',
      isActive: true,
    });

    for (const manager of departmentManagers) {
      await NotificationService.createNotification({
        user: manager._id,
        title: 'طلب جديد',
        message: `تم إنشاء طلب جديد: ${request.requestNumber}`,
        type: 'general',
        relatedRequest: request._id,
      });
    }

    return request;
  }

  static async updateRequest(
    requestId: string,
    input: UpdateRequestInput,
    currentUser: IUser
  ): Promise<IRequest> {
    await connectToDatabase();

    const request = await Request.findById(requestId);

    if (!request) {
      throw new AppError('الطلب غير موجود', 404, 'REQUEST_NOT_FOUND');
    }

    // Check permissions
    const canUpdate = await this.canUserUpdateRequest(currentUser, request);
    if (!canUpdate) {
      throw new AppError('ليس لديك صلاحية لتحديث هذا الطلب', 403, 'FORBIDDEN');
    }

    const changes: Array<{ field: string; oldValue: any; newValue: any }> = [];

    // Track changes
    if (input.title && input.title !== request.title) {
      changes.push({ field: 'title', oldValue: request.title, newValue: input.title });
      request.title = input.title;
    }

    if (input.description && input.description !== request.description) {
      changes.push({ field: 'description', oldValue: request.description, newValue: input.description });
      request.description = input.description;
    }

    if (input.department && input.department.toString() !== request.department.toString()) {
      changes.push({ field: 'department', oldValue: request.department, newValue: input.department });
      request.department = new mongoose.Types.ObjectId(input.department);
    }

    if (input.priority && input.priority !== request.priority) {
      changes.push({ field: 'priority', oldValue: request.priority, newValue: input.priority });
      request.priority = input.priority;
    }

    if (input.status && input.status !== request.status) {
      changes.push({ field: 'status', oldValue: request.status, newValue: input.status });
      request.status = input.status;

      if (input.status === REQUEST_STATUS.COMPLETED || input.status === REQUEST_STATUS.CLOSED) {
        request.completedAt = new Date();
      }
    }

    if (input.assignedTo && input.assignedTo !== request.assignedTo?.toString()) {
      changes.push({ field: 'assignedTo', oldValue: request.assignedTo, newValue: input.assignedTo });
      request.assignedTo = new mongoose.Types.ObjectId(input.assignedTo);

      // Notify assigned user
      await NotificationService.createNotification({
        user: new mongoose.Types.ObjectId(input.assignedTo),
        title: 'تم تعيين طلب لك',
        message: `تم تعيين الطلب ${request.requestNumber} لك`,
        type: 'request_assigned',
        relatedRequest: request._id,
      });
    }

    if (input.dueDate && input.dueDate !== request.dueDate) {
      changes.push({ field: 'dueDate', oldValue: request.dueDate, newValue: input.dueDate });
      request.dueDate = input.dueDate;
    }

    if (input.delayReason && input.delayReason !== request.delayReason) {
      changes.push({ field: 'delayReason', oldValue: request.delayReason, newValue: input.delayReason });
      request.delayReason = input.delayReason;
    }

    if (input.progress !== undefined && input.progress !== request.progress) {
      changes.push({ field: 'progress', oldValue: request.progress, newValue: input.progress });
      request.progress = input.progress;
    }

    await request.save();

    // Log activities for each change
    for (const change of changes) {
      await ActivityLog.create({
        request: request._id,
        user: currentUser._id,
        action: `update_${change.field}`,
        description: `تغيير ${this.getFieldLabel(change.field)} من "${change.oldValue}" إلى "${change.newValue}"`,
        previousValue: String(change.oldValue),
        newValue: String(change.newValue),
      });
    }

    if (changes.length > 0) {
      await AuditService.log(
        currentUser._id,
        'update_request',
        'Request',
        request._id.toString(),
        `تحديث الطلب: ${request.requestNumber}`
      );
    }

    return request;
  }

  static async deleteRequest(requestId: string, currentUser: IUser): Promise<void> {
    await connectToDatabase();

    const request = await Request.findById(requestId);

    if (!request) {
      throw new AppError('الطلب غير موجود', 404, 'REQUEST_NOT_FOUND');
    }

    await Request.deleteOne({ _id: requestId });

    await AuditService.log(
      currentUser._id,
      'delete_request',
      'Request',
      requestId,
      `حذف الطلب: ${request.requestNumber}`
    );
  }

  static async listRequests(page = 1, perPage = 10, filters: any = {}, currentUser: IUser) {
    await connectToDatabase();

    const query: any = {};

    // Apply permission-based filters
    if (currentUser.role === 'department_manager') {
      query.department = currentUser.department;
    } else if (currentUser.role === 'employee') {
      query.$or = [
        { createdBy: currentUser._id },
        { assignedTo: currentUser._id },
      ];
    }

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.priority) {
      query.priority = filters.priority;
    }

    if (filters.department) {
      query.department = filters.department;
    }

    if (filters.assignedTo) {
      query.assignedTo = filters.assignedTo;
    }

    if (filters.search) {
      query.$or = [
        { requestNumber: { $regex: filters.search, $options: 'i' } },
        { title: { $regex: filters.search, $options: 'i' } },
      ];
    }

    if (filters.dateFrom || filters.dateTo) {
      query.createdAt = {};
      if (filters.dateFrom) {
        query.createdAt.$gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        query.createdAt.$lte = new Date(filters.dateTo);
      }
    }

    const total = await Request.countDocuments(query);
    const requests = await Request.find(query)
      .populate('department', 'name code')
      .populate('equipment', 'name identificationNumber')
      .populate('createdBy', 'name username')
      .populate('assignedTo', 'name username')
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    return { requests, total, page, perPage };
  }

  static async getRequestById(requestId: string, currentUser: IUser): Promise<IRequest> {
    await connectToDatabase();

    const request = await Request.findById(requestId)
      .populate('department', 'name code')
      .populate('equipment', 'name identificationNumber type location')
      .populate('createdBy', 'name username email')
      .populate('assignedTo', 'name username email');

    if (!request) {
      throw new AppError('الطلب غير موجود', 404, 'REQUEST_NOT_FOUND');
    }

    // Check permission
    const canView = await this.canUserViewRequest(currentUser, request);
    if (!canView) {
      throw new AppError('ليس لديك صلاحية لعرض هذا الطلب', 403, 'FORBIDDEN');
    }

    return request;
  }

  static async getRequestActivity(requestId: string, currentUser: IUser) {
    await connectToDatabase();

    const request = await Request.findById(requestId);

    if (!request) {
      throw new AppError('الطلب غير موجود', 404, 'REQUEST_NOT_FOUND');
    }

    const canView = await this.canUserViewRequest(currentUser, request);
    if (!canView) {
      throw new AppError('ليس لديك صلاحية لعرض هذا الطلب', 403, 'FORBIDDEN');
    }

    return ActivityLog.find({ request: requestId })
      .populate('user', 'name username')
      .sort({ createdAt: -1 });
  }

  private static async canUserUpdateRequest(user: IUser, request: IRequest): Promise<boolean> {
    if (user.role === 'system_admin' || user.role === 'facility_manager') {
      return true;
    }

    if (user.role === 'department_manager') {
      return request.department.toString() === user.department?.toString();
    }

    if (user.role === 'employee') {
      return (
        request.createdBy.toString() === user._id.toString() ||
        request.assignedTo?.toString() === user._id.toString()
      );
    }

    return false;
  }

  private static async canUserViewRequest(user: IUser, request: IRequest): Promise<boolean> {
    if (user.role === 'system_admin' || user.role === 'facility_manager' || user.role === 'viewer') {
      return true;
    }

    if (user.role === 'department_manager') {
      return request.department.toString() === user.department?.toString();
    }

    if (user.role === 'employee') {
      return (
        request.createdBy.toString() === user._id.toString() ||
        request.assignedTo?.toString() === user._id.toString()
      );
    }

    return false;
  }

  private static getFieldLabel(field: string): string {
    const labels: Record<string, string> = {
      title: 'العنوان',
      description: 'الوصف',
      department: 'القسم',
      priority: 'الأولوية',
      status: 'الحالة',
      assignedTo: 'المسؤول',
      dueDate: 'الموعد النهائي',
      delayReason: 'سبب التأخير',
      progress: 'نسبة الإنجاز',
    };
    return labels[field] || field;
  }
}