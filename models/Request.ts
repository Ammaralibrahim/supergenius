import mongoose, { Schema, Model, Document } from 'mongoose';
import { REQUEST_STATUS, RequestStatus } from '@/lib/constants/request-status';
import { PRIORITIES, Priority } from '@/lib/constants/priorities';
import { DELAY_REASONS, DelayReason } from '@/lib/constants/delay-reasons';

export interface IRequest extends Document {
  requestNumber: string;
  title: string;
  description: string;
  department: mongoose.Types.ObjectId;
  equipment?: mongoose.Types.ObjectId;
  priority: Priority;
  status: RequestStatus;
  createdBy: mongoose.Types.ObjectId;
  assignedTo?: mongoose.Types.ObjectId;
  dueDate?: Date;
  delayReason?: DelayReason;
  delayReasonDescription?: string;
  progress: number;
  attachments: Array<{
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

const RequestSchema = new Schema<IRequest>(
  {
    requestNumber: {
      type: String,
      required: [true, 'رقم الطلب مطلوب'],
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'عنوان الطلب مطلوب'],
      trim: true,
      minlength: [3, 'عنوان الطلب يجب أن يكون أكثر من 3 أحرف'],
      maxlength: [200, 'عنوان الطلب يجب أن يكون أقل من 200 حرف'],
    },
    description: {
      type: String,
      required: [true, 'وصف الطلب مطلوب'],
      trim: true,
      minlength: [10, 'وصف الطلب يجب أن يكون أكثر من 10 أحرف'],
      maxlength: [2000, 'وصف الطلب يجب أن يكون أقل من 2000 حرف'],
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'القسم مطلوب'],
      index: true,
    },
    equipment: {
      type: Schema.Types.ObjectId,
      ref: 'Equipment',
    },
    priority: {
      type: String,
      enum: Object.values(PRIORITIES),
      default: PRIORITIES.MEDIUM,
      required: [true, 'الأولوية مطلوبة'],
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(REQUEST_STATUS),
      default: REQUEST_STATUS.NEW,
      required: [true, 'الحالة مطلوبة'],
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'المنشئ مطلوب'],
      index: true,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    dueDate: {
      type: Date,
      index: true,
    },
    delayReason: {
      type: String,
      enum: Object.values(DELAY_REASONS),
    },
    delayReasonDescription: {
      type: String,
      trim: true,
      maxlength: [500, 'وصف سبب التأخير يجب أن يكون أقل من 500 حرف'],
    },
    progress: {
      type: Number,
      min: [0, 'نسبة الإنجاز لا يمكن أن تكون سالبة'],
      max: [100, 'نسبة الإنجاز لا يمكن أن تتجاوز 100'],
      default: 0,
    },
    attachments: [
      {
        filename: String,
        originalName: String,
        mimeType: String,
        size: Number,
        url: String,
      },
    ],
    completedAt: {
      type: Date,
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

RequestSchema.index({ requestNumber: 1 }, { unique: true });
RequestSchema.index({ status: 1, priority: 1 });
RequestSchema.index({ department: 1, status: 1 });
RequestSchema.index({ assignedTo: 1, status: 1 });
RequestSchema.index({ createdBy: 1 });
RequestSchema.index({ dueDate: 1 });
RequestSchema.index({ createdAt: -1 });

export const Request: Model<IRequest> =
  mongoose.models.Request || mongoose.model<IRequest>('Request', RequestSchema);