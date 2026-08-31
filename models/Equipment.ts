import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IEquipment extends Document {
  name: string;
  identificationNumber: string;
  type: string;
  location?: string;
  department?: mongoose.Types.ObjectId;
  status: 'operational' | 'maintenance' | 'broken' | 'inactive';
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EquipmentSchema = new Schema<IEquipment>(
  {
    name: {
      type: String,
      required: [true, 'اسم المعدة مطلوب'],
      trim: true,
      minlength: [2, 'اسم المعدة يجب أن يكون أكثر من حرفين'],
      maxlength: [200, 'اسم المعدة يجب أن يكون أقل من 200 حرف'],
    },
    identificationNumber: {
      type: String,
      required: [true, 'رقم التعريف مطلوب'],
      trim: true,
      unique: true,
      maxlength: [100, 'رقم التعريف يجب أن يكون أقل من 100 حرف'],
    },
    type: {
      type: String,
      required: [true, 'نوع المعدة مطلوب'],
      trim: true,
      maxlength: [100, 'نوع المعدة يجب أن يكون أقل من 100 حرف'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [200, 'الموقع يجب أن يكون أقل من 200 حرف'],
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
    },
    status: {
      type: String,
      enum: ['operational', 'maintenance', 'broken', 'inactive'],
      default: 'operational',
      required: [true, 'حالة المعدة مطلوبة'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'الوصف يجب أن يكون أقل من 1000 حرف'],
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

EquipmentSchema.index({ identificationNumber: 1 }, { unique: true });
EquipmentSchema.index({ type: 1 });
EquipmentSchema.index({ department: 1 });
EquipmentSchema.index({ status: 1 });
EquipmentSchema.index({ isActive: 1 });

export const Equipment: Model<IEquipment> =
  mongoose.models.Equipment || mongoose.model<IEquipment>('Equipment', EquipmentSchema);