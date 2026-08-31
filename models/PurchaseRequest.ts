import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IPurchaseRequest extends Document {
  requestNumber: string;
  sparePart: mongoose.Types.ObjectId;
  quantity: number;
  relatedRequest?: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  status: 'new' | 'under_review' | 'approved' | 'rejected' | 'ordered' | 'received' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PurchaseRequestSchema = new Schema<IPurchaseRequest>(
  {
    requestNumber: {
      type: String,
      required: [true, 'رقم طلب الشراء مطلوب'],
      unique: true,
      index: true,
    },
    sparePart: {
      type: Schema.Types.ObjectId,
      ref: 'SparePart',
      required: [true, 'قطعة الغيار مطلوبة'],
      index: true,
    },
    quantity: {
      type: Number,
      required: [true, 'الكمية مطلوبة'],
      min: [1, 'الكمية يجب أن تكون أكثر من صفر'],
    },
    relatedRequest: {
      type: Schema.Types.ObjectId,
      ref: 'Request',
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'المنشئ مطلوب'],
      index: true,
    },
    status: {
      type: String,
      enum: ['new', 'under_review', 'approved', 'rejected', 'ordered', 'received', 'closed'],
      default: 'new',
      required: [true, 'الحالة مطلوبة'],
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
      required: [true, 'الأولوية مطلوبة'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'الملاحظات يجب أن تكون أقل من 1000 حرف'],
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

PurchaseRequestSchema.index({ requestNumber: 1 }, { unique: true });
PurchaseRequestSchema.index({ sparePart: 1 });
PurchaseRequestSchema.index({ status: 1 });
PurchaseRequestSchema.index({ createdBy: 1 });
PurchaseRequestSchema.index({ createdAt: -1 });

export const PurchaseRequest: Model<IPurchaseRequest> =
  mongoose.models.PurchaseRequest || mongoose.model<IPurchaseRequest>('PurchaseRequest', PurchaseRequestSchema);