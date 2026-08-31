import bcrypt from 'bcryptjs';
import { User, IUser } from '@/models/User';
import { AppError } from '@/lib/utils/errors';
import { createSessionToken, setSessionCookie } from '@/lib/auth/auth';
import { AuditLog } from '@/models/AuditLog';
import { connectToDatabase } from '@/lib/db/mongoose';

export interface LoginInput {
  username: string;
  password: string;
}

export interface LoginResult {
  user: IUser;
  token: string;
}

export class AuthService {
  static async login(input: LoginInput, ipAddress?: string, userAgent?: string): Promise<LoginResult> {
    await connectToDatabase();

    const user = await User.findOne({
      $or: [
        { username: input.username },
        { email: input.username.toLowerCase() },
      ],
    }).select('+password');

    if (!user) {
      throw new AppError('اسم المستخدم أو كلمة المرور غير صحيحة', 401, 'INVALID_CREDENTIALS');
    }

    if (!user.isActive) {
      throw new AppError('هذا الحساب معطل. يرجى التواصل مع المسؤول', 403, 'ACCOUNT_DISABLED');
    }

    const isValidPassword = await bcrypt.compare(input.password, user.password);

    if (!isValidPassword) {
      throw new AppError('اسم المستخدم أو كلمة المرور غير صحيحة', 401, 'INVALID_CREDENTIALS');
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Create session token
    const token = await createSessionToken(user);

    // Log audit
    await AuditLog.create({
      user: user._id,
      action: 'login',
      entityType: 'User',
      entityId: user._id.toString(),
      description: `تسجيل دخول المستخدم ${user.name}`,
      ipAddress,
      userAgent,
    });

    return { user, token };
  }

  static async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    await connectToDatabase();

    const user = await User.findById(userId).select('+password');

    if (!user) {
      throw new AppError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password);

    if (!isValidPassword) {
      throw new AppError('كلمة المرور الحالية غير صحيحة', 400, 'INVALID_PASSWORD');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    user.password = hashedPassword;
    await user.save();
  }

  static async resetPassword(
    userId: string,
    newPassword: string,
    adminUser: IUser
  ): Promise<void> {
    await connectToDatabase();

    const user = await User.findById(userId);

    if (!user) {
      throw new AppError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    user.password = hashedPassword;
    await user.save();

    await AuditLog.create({
      user: adminUser._id,
      action: 'reset_password',
      entityType: 'User',
      entityId: user._id.toString(),
      description: `إعادة تعيين كلمة المرور للمستخدم ${user.name}`,
    });
  }
}