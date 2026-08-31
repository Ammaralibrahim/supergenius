import bcrypt from 'bcryptjs';
import { User, IUser } from '@/models/User';
import { AppError } from '@/lib/utils/errors';
import { connectToDatabase } from '@/lib/db/mongoose';
import { ROLES, Role } from '@/lib/constants/roles';
import { AuditLog } from '@/models/AuditLog';

export interface CreateUserInput {
  name: string;
  email: string;
  username: string;
  password: string;
  role: Role;
  department?: string;
  position?: string;
  phone?: string;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  username?: string;
  role?: Role;
  department?: string;
  position?: string;
  phone?: string;
  isActive?: boolean;
}

export class UserService {
  static async createUser(input: CreateUserInput, adminUser: IUser): Promise<IUser> {
    await connectToDatabase();

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [
        { email: input.email.toLowerCase() },
        { username: input.username },
      ],
    });

    if (existingUser) {
      throw new AppError('المستخدم موجود بالفعل', 400, 'USER_EXISTS');
    }

    const hashedPassword = await bcrypt.hash(input.password, 12);

    const user = await User.create({
      ...input,
      email: input.email.toLowerCase(),
      password: hashedPassword,
    });

    await AuditLog.create({
      user: adminUser._id,
      action: 'create_user',
      entityType: 'User',
      entityId: user._id.toString(),
      description: `إنشاء مستخدم جديد: ${user.name}`,
      metadata: { role: user.role, department: user.department },
    });

    return user;
  }

  static async updateUser(
    userId: string,
    input: UpdateUserInput,
    adminUser: IUser
  ): Promise<IUser> {
    await connectToDatabase();

    const user = await User.findById(userId);

    if (!user) {
      throw new AppError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    // Check email uniqueness
    if (input.email && input.email !== user.email) {
      const existingUser = await User.findOne({ email: input.email.toLowerCase() });
      if (existingUser) {
        throw new AppError('البريد الإلكتروني مستخدم بالفعل', 400, 'EMAIL_EXISTS');
      }
    }

    // Check username uniqueness
    if (input.username && input.username !== user.username) {
      const existingUser = await User.findOne({ username: input.username });
      if (existingUser) {
        throw new AppError('اسم المستخدم مستخدم بالفعل', 400, 'USERNAME_EXISTS');
      }
    }

    Object.assign(user, input);
    if (input.email) {
      user.email = input.email.toLowerCase();
    }
    await user.save();

    await AuditLog.create({
      user: adminUser._id,
      action: 'update_user',
      entityType: 'User',
      entityId: user._id.toString(),
      description: `تحديث بيانات المستخدم: ${user.name}`,
    });

    return user;
  }

  static async deactivateUser(userId: string, adminUser: IUser): Promise<void> {
    await connectToDatabase();

    const user = await User.findById(userId);

    if (!user) {
      throw new AppError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    user.isActive = false;
    await user.save();

    await AuditLog.create({
      user: adminUser._id,
      action: 'deactivate_user',
      entityType: 'User',
      entityId: user._id.toString(),
      description: `تعطيل المستخدم: ${user.name}`,
    });
  }

  static async activateUser(userId: string, adminUser: IUser): Promise<void> {
    await connectToDatabase();

    const user = await User.findById(userId);

    if (!user) {
      throw new AppError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    user.isActive = true;
    await user.save();

    await AuditLog.create({
      user: adminUser._id,
      action: 'activate_user',
      entityType: 'User',
      entityId: user._id.toString(),
      description: `تفعيل المستخدم: ${user.name}`,
    });
  }

  static async listUsers(page = 1, perPage = 10, filters: any = {}) {
    await connectToDatabase();

    const query: any = {};

    if (filters.role) {
      query.role = filters.role;
    }

    if (filters.department) {
      query.department = filters.department;
    }

    if (filters.isActive !== undefined) {
      query.isActive = filters.isActive;
    }

    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { email: { $regex: filters.search, $options: 'i' } },
        { username: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .populate('department', 'name code')
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    return { users, total, page, perPage };
  }

  static async getUserById(userId: string): Promise<IUser> {
    await connectToDatabase();

    const user = await User.findById(userId).populate('department', 'name code');

    if (!user) {
      throw new AppError('المستخدم غير موجود', 404, 'USER_NOT_FOUND');
    }

    return user;
  }
}