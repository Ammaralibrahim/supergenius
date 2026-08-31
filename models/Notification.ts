import mongoose, { Schema, Model, Document } from 'mongoose';

export interface INotification extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: 'request_assigned' | 'status_changed' | 'comment_added' | 'low_stock' | 'purchase_request' | 'deadline_approaching' | 'general';
  relatedRequest?: mongoose.Types.ObjectId;
  relatedPurchaseRequest?: mongoose.Types.ObjectId;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'المستخدم مطلوب'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'العنوان مطلوب'],
      trim: true,
      maxlength: [200, 'العنوان يجب أن يكون أقل من 200 حرف'],
    },
    message: {
      type: String,
      required: [true, 'الرسالة مطلوبة'],
      trim: true,
      maxlength: [1000, 'الرسالة يجب أن تكون أقل من 1000 حرف'],
    },
    type: {
      type: String,
      enum: ['request_assigned', 'status_changed', 'comment_added', 'low_stock', 'purchase_request', 'deadline_approaching', 'general'],
      required: [true, 'نوع الإشعار مطلوب'],
    },
    relatedRequest: {
      type: Schema.Types.ObjectId,
      ref: 'Request',
      index: true,
    },
    relatedPurchaseRequest: {
      type: Schema.Types.ObjectId,
      ref: 'PurchaseRequest',
      index: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

NotificationSchema.index({ user: 1, isRead: 1 });
NotificationSchema.index({ user: 1, createdAt: -1 });
NotificationSchema.index({ type: 1 });

export const Notification: Model<INotification> =
  mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);