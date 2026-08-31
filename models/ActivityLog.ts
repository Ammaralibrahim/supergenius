import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IActivityLog extends Document {
  request: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  action: string;
  description: string;
  previousValue?: string;
  newValue?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    request: {
      type: Schema.Types.ObjectId,
      ref: 'Request',
      required: [true, 'الطلب مطلوب'],
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'المستخدم مطلوب'],
      index: true,
    },
    action: {
      type: String,
      required: [true, 'الإجراء مطلوب'],
      trim: true,
      maxlength: [100, 'الإجراء يجب أن يكون أقل من 100 حرف'],
    },
    description: {
      type: String,
      required: [true, 'الوصف مطلوب'],
      trim: true,
      maxlength: [1000, 'الوصف يجب أن يكون أقل من 1000 حرف'],
    },
    previousValue: {
      type: String,
    },
    newValue: {
      type: String,
    },
    metadata: {
      type: Schema.Types.Mixed,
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

ActivityLogSchema.index({ request: 1, createdAt: -1 });
ActivityLogSchema.index({ user: 1 });
ActivityLogSchema.index({ action: 1 });
ActivityLogSchema.index({ createdAt: -1 });

export const ActivityLog: Model<IActivityLog> =
  mongoose.models.ActivityLog || mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);