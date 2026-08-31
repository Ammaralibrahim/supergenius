import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IDepartment extends Document {
  name: string;
  code: string;
  description?: string;
  manager?: mongoose.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DepartmentSchema = new Schema<IDepartment>(
  {
    name: {
      type: String,
      required: [true, 'اسم القسم مطلوب'],
      trim: true,
      minlength: [2, 'اسم القسم يجب أن يكون أكثر من حرفين'],
      maxlength: [100, 'اسم القسم يجب أن يكون أقل من 100 حرف'],
      unique: true,
    },
    code: {
      type: String,
      required: [true, 'رمز القسم مطلوب'],
      trim: true,
      uppercase: true,
      minlength: [2, 'رمز القسم يجب أن يكون أكثر من حرفين'],
      maxlength: [20, 'رمز القسم يجب أن يكون أقل من 20 حرف'],
      unique: true,
      match: [/^[A-Z0-9_]+$/, 'رمز القسم يجب أن يحتوي على أحرف إنجليزية كبيرة وأرقام فقط'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'الوصف يجب أن يكون أقل من 500 حرف'],
    },
    manager: {
      type: Schema.Types.ObjectId,
      ref: 'User',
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

DepartmentSchema.index({ name: 1 }, { unique: true });
DepartmentSchema.index({ code: 1 }, { unique: true });
DepartmentSchema.index({ isActive: 1 });

export const Department: Model<IDepartment> =
  mongoose.models.Department || mongoose.model<IDepartment>('Department', DepartmentSchema);