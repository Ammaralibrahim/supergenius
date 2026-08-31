import mongoose from 'mongoose';
import { AuditLog } from '@/models/AuditLog';
import { connectToDatabase } from '@/lib/db/mongoose';

export class AuditService {
  static async log(
    userId: mongoose.Types.ObjectId,
    action: string,
    entityType: string,
    entityId?: string,
    description?: string,
    metadata?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await connectToDatabase();

    await AuditLog.create({
      user: userId,
      action,
      entityType,
      entityId,
      description,
      metadata,
      ipAddress,
      userAgent,
    });
  }

  static async listAuditLogs(page = 1, perPage = 20, filters: any = {}) {
    await connectToDatabase();

    const query: any = {};

    if (filters.action) {
      query.action = filters.action;
    }

    if (filters.entityType) {
      query.entityType = filters.entityType;
    }

    if (filters.userId) {
      query.user = filters.userId;
    }

    if (filters.search) {
      query.$or = [
        { description: { $regex: filters.search, $options: 'i' } },
        { action: { $regex: filters.search, $options: 'i' } },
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

    const total = await AuditLog.countDocuments(query);
    const auditLogs = await AuditLog.find(query)
      .populate('user', 'name username')
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    return { auditLogs, total, page, perPage };
  }
}