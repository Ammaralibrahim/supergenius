import mongoose, { Schema, Model, Document } from 'mongoose';
import { ROLES, Role } from '@/lib/constants/roles';

export interface IUser extends Document {
  name: string;
  email: string;
  username: string;
  password: string;
  role: Role;
  department?: mongoose.Types.ObjectId;
  position?: string;
  phone?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'الاسم مطلوب'],
      trim: true,
      minlength: [2, 'الاسم يجب أن يكون أكثر من حرفين'],
      maxlength: [100, 'الاسم يجب أن يكون أقل من 100 حرف'],
    },
    email: {
      type: String,
      required: [true, 'البريد الإلكتروني مطلوب'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'البريد الإلكتروني غير صحيح'],
    },
    username: {
      type: String,
      required: [true, 'اسم المستخدم مطلوب'],
      unique: true,
      trim: true,
      minlength: [3, 'اسم المستخدم يجب أن يكون أكثر من 3 أحرف'],
      maxlength: [50, 'اسم المستخدم يجب أن يكون أقل من 50 حرف'],
      match: [/^[a-zA-Z0-9_]+$/, 'اسم المستخدم يجب أن يحتوي على أحرف إنجليزية وأرقام فقط'],
    },
    password: {
      type: String,
      required: [true, 'كلمة المرور مطلوبة'],
      minlength: [8, 'كلمة المرور يجب أن تكون أكثر من 8 أحرف'],
      select: false,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.EMPLOYEE,
      required: [true, 'الدور مطلوب'],
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
    },
    position: {
      type: String,
      trim: true,
      maxlength: [100, 'المسمى الوظيفي يجب أن يكون أقل من 100 حرف'],
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[0-9+\-\s()]+$/, 'رقم الهاتف غير صحيح'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ username: 1 }, { unique: true });
UserSchema.index({ role: 1 });
UserSchema.index({ department: 1 });
UserSchema.index({ isActive: 1 });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);