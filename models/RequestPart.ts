import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IRequestPart extends Document {
  request: mongoose.Types.ObjectId;
  sparePart: mongoose.Types.ObjectId;
  quantity: number;
  reservedQuantity: number;
  status: 'pending' | 'reserved' | 'issued' | 'cancelled';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RequestPartSchema = new Schema<IRequestPart>(
  {
    request: {
      type: Schema.Types.ObjectId,
      ref: 'Request',
      required: [true, 'الطلب مطلوب'],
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
    reservedQuantity: {
      type: Number,
      default: 0,
      min: [0, 'الكمية المحجوزة لا يمكن أن تكون سالبة'],
    },
    status: {
      type: String,
      enum: ['pending', 'reserved', 'issued', 'cancelled'],
      default: 'pending',
      required: [true, 'الحالة مطلوبة'],
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'الملاحظات يجب أن تكون أقل من 500 حرف'],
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

RequestPartSchema.index({ request: 1, sparePart: 1 }, { unique: true });
RequestPartSchema.index({ sparePart: 1, status: 1 });
RequestPartSchema.index({ status: 1 });

export const RequestPart: Model<IRequestPart> =
  mongoose.models.RequestPart || mongoose.model<IRequestPart>('RequestPart', RequestPartSchema);