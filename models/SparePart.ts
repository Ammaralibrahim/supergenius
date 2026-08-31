import mongoose, { Schema, Model, Document } from 'mongoose';

export interface ISparePart extends Document {
  partNumber: string;
  name: string;
  category: string;
  quantity: number;
  minimumStock: number;
  location?: string;
  unit: string;
  description?: string;
  reservedQuantity: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SparePartSchema = new Schema<ISparePart>(
  {
    partNumber: {
      type: String,
      required: [true, 'رقم القطعة مطلوب'],
      trim: true,
      unique: true,
      maxlength: [100, 'رقم القطعة يجب أن يكون أقل من 100 حرف'],
    },
    name: {
      type: String,
      required: [true, 'اسم القطعة مطلوب'],
      trim: true,
      minlength: [2, 'اسم القطعة يجب أن يكون أكثر من حرفين'],
      maxlength: [200, 'اسم القطعة يجب أن يكون أقل من 200 حرف'],
    },
    category: {
      type: String,
      required: [true, 'الفئة مطلوبة'],
      trim: true,
      maxlength: [100, 'الفئة يجب أن تكون أقل من 100 حرف'],
    },
    quantity: {
      type: Number,
      required: [true, 'الكمية مطلوبة'],
      min: [0, 'الكمية لا يمكن أن تكون سالبة'],
      default: 0,
    },
    minimumStock: {
      type: Number,
      required: [true, 'الحد الأدنى مطلوب'],
      min: [0, 'الحد الأدنى لا يمكن أن يكون سالباً'],
      default: 0,
    },
    location: {
      type: String,
      trim: true,
      maxlength: [200, 'الموقع يجب أن يكون أقل من 200 حرف'],
    },
    unit: {
      type: String,
      required: [true, 'الوحدة مطلوبة'],
      trim: true,
      maxlength: [50, 'الوحدة يجب أن تكون أقل من 50 حرف'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'الوصف يجب أن يكون أقل من 1000 حرف'],
    },
    reservedQuantity: {
      type: Number,
      default: 0,
      min: [0, 'الكمية المحجوزة لا يمكن أن تكون سالبة'],
    },
    isActive: {
      type: Boolean,
      default: true,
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

SparePartSchema.index({ partNumber: 1 }, { unique: true });
SparePartSchema.index({ category: 1 });
SparePartSchema.index({ quantity: 1 });
SparePartSchema.index({ isActive: 1 });
SparePartSchema.index({ minimumStock: 1 });

// Virtual for available quantity
SparePartSchema.virtual('availableQuantity').get(function (this: ISparePart) {
  return this.quantity - this.reservedQuantity;
});

export const SparePart: Model<ISparePart> =
  mongoose.models.SparePart || mongoose.model<ISparePart>('SparePart', SparePartSchema);