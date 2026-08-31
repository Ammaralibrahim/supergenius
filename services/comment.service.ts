import mongoose from 'mongoose';
import { Comment, IComment } from '@/models/Comment';
import { ActivityLog } from '@/models/ActivityLog';
import { Request } from '@/models/Request';
import { Notification } from '@/models/Notification';
import { User, IUser } from '@/models/User';
import { AppError } from '@/lib/utils/errors';
import { connectToDatabase } from '@/lib/db/mongoose';
import { NotificationService } from './notification.service';

export interface CreateCommentInput {
  requestId: string;
  content: string;
}

export class CommentService {
  static async createComment(
    input: CreateCommentInput,
    currentUser: IUser
  ): Promise<IComment> {
    await connectToDatabase();

    const request = await Request.findById(input.requestId);

    if (!request) {
      throw new AppError('الطلب غير موجود', 404, 'REQUEST_NOT_FOUND');
    }

    const comment = await Comment.create({
      request: input.requestId,
      user: currentUser._id,
      content: input.content,
    });

    await ActivityLog.create({
      request: input.requestId,
      user: currentUser._id,
      action: 'comment_added',
      description: 'إضافة تعليق',
      newValue: input.content,
    });

    // Notify request creator and assignee
    const notifyUsers = new Set<string>([
      request.createdBy.toString(),
      ...(request.assignedTo ? [request.assignedTo.toString()] : []),
    ]);

    notifyUsers.delete(currentUser._id.toString());

    for (const userId of notifyUsers) {
      await NotificationService.createNotification({
        user: new mongoose.Types.ObjectId(userId),
        title: 'تعليق جديد',
        message: `تمت إضافة تعليق جديد على الطلب ${request.requestNumber}`,
        type: 'comment_added',
        relatedRequest: request._id,
      });
    }

    return comment;
  }

  static async listComments(requestId: string): Promise<IComment[]> {
    await connectToDatabase();

    return Comment.find({ request: requestId })
      .populate('user', 'name username')
      .sort({ createdAt: -1 });
  }

  static async deleteComment(
    commentId: string,
    currentUser: IUser
  ): Promise<void> {
    await connectToDatabase();

    const comment = await Comment.findById(commentId);

    if (!comment) {
      throw new AppError('التعليق غير موجود', 404, 'COMMENT_NOT_FOUND');
    }

    // Only admin or comment author can delete
    if (
      currentUser.role !== 'system_admin' &&
      comment.user.toString() !== currentUser._id.toString()
    ) {
      throw new AppError('ليس لديك صلاحية لحذف هذا التعليق', 403, 'FORBIDDEN');
    }

    await Comment.deleteOne({ _id: commentId });
  }
}