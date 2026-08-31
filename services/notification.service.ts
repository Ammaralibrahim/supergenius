import mongoose from 'mongoose';
import { Notification, INotification } from '@/models/Notification';
import { AppError } from '@/lib/utils/errors';
import { connectToDatabase } from '@/lib/db/mongoose';

export interface CreateNotificationInput {
  user: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: 'request_assigned' | 'status_changed' | 'comment_added' | 'low_stock' | 'purchase_request' | 'deadline_approaching' | 'general';
  relatedRequest?: mongoose.Types.ObjectId;
  relatedPurchaseRequest?: mongoose.Types.ObjectId;
}

export class NotificationService {
  static async createNotification(input: CreateNotificationInput): Promise<INotification> {
    await connectToDatabase();

    return Notification.create(input);
  }

  static async listNotifications(userId: string, page = 1, perPage = 20) {
    await connectToDatabase();

    const query = { user: userId };

    const total = await Notification.countDocuments(query);
    const notifications = await Notification.find(query)
      .populate('relatedRequest', 'requestNumber title')
      .populate('relatedPurchaseRequest', 'requestNumber')
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    return { notifications, total, page, perPage };
  }

  static async getUnreadCount(userId: string): Promise<number> {
    await connectToDatabase();

    return Notification.countDocuments({ user: userId, isRead: false });
  }

  static async markAsRead(notificationId: string, userId: string): Promise<void> {
    await connectToDatabase();

    const notification = await Notification.findOne({
      _id: notificationId,
      user: userId,
    });

    if (!notification) {
      throw new AppError('الإشعار غير موجود', 404, 'NOTIFICATION_NOT_FOUND');
    }

    notification.isRead = true;
    await notification.save();
  }

  static async markAllAsRead(userId: string): Promise<void> {
    await connectToDatabase();

    await Notification.updateMany(
      { user: userId, isRead: false },
      { isRead: true }
    );
  }

  static async deleteNotification(notificationId: string, userId: string): Promise<void> {
    await connectToDatabase();

    const notification = await Notification.findOne({
      _id: notificationId,
      user: userId,
    });

    if (!notification) {
      throw new AppError('الإشعار غير موجود', 404, 'NOTIFICATION_NOT_FOUND');
    }

    await Notification.deleteOne({ _id: notificationId });
  }
}