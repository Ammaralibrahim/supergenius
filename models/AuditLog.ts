import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IAuditLog extends Document {
  user: mongoose.Types.ObjectId;
  action: string;
  entityType: string;
  entityId?: string;
  description: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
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
      index: true,
    },
    entityType: {
      type: String,
      required: [true, 'نوع الكيان مطلوب'],
      trim: true,
      maxlength: [50, 'نوع الكيان يجب أن يكون أقل من 50 حرف'],
      index: true,
    },
    entityId: {
      type: String,
      maxlength: [100, 'معرف الكيان يجب أن يكون أقل من 100 حرف'],
    },
    description: {
      type: String,
      required: [true, 'الوصف مطلوب'],
      trim: true,
      maxlength: [1000, 'الوصف يجب أن يكون أقل من 1000 حرف'],
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
    ipAddress: {
      type: String,
      maxlength: [50, 'عنوان IP يجب أن يكون أقل من 50 حرف'],
    },
    userAgent: {
      type: String,
      maxlength: [500, 'User Agent يجب أن يكون أقل من 500 حرف'],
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

AuditLogSchema.index({ user: 1, createdAt: -1 });
AuditLogSchema.index({ action: 1 });
AuditLogSchema.index({ entityType: 1, entityId: 1 });
AuditLogSchema.index({ createdAt: -1 });

export const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);