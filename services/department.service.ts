import { Department, IDepartment } from '@/models/Department';
import { AppError } from '@/lib/utils/errors';
import { connectToDatabase } from '@/lib/db/mongoose';
import { AuditLog } from '@/models/AuditLog';
import { IUser } from '@/models/User';

export interface CreateDepartmentInput {
  name: string;
  code: string;
  description?: string;
  manager?: string;
}

export interface UpdateDepartmentInput {
  name?: string;
  code?: string;
  description?: string;
  manager?: string;
  isActive?: boolean;
}

export class DepartmentService {
  static async createDepartment(input: CreateDepartmentInput, adminUser: IUser): Promise<IDepartment> {
    await connectToDatabase();

    const existingDepartment = await Department.findOne({
      $or: [{ name: input.name }, { code: input.code }],
    });

    if (existingDepartment) {
      throw new AppError('القسم موجود بالفعل', 400, 'DEPARTMENT_EXISTS');
    }

    const department = await Department.create(input);

    await AuditLog.create({
      user: adminUser._id,
      action: 'create_department',
      entityType: 'Department',
      entityId: department._id.toString(),
      description: `إنشاء قسم جديد: ${department.name}`,
    });

    return department;
  }

  static async updateDepartment(
    departmentId: string,
    input: UpdateDepartmentInput,
    adminUser: IUser
  ): Promise<IDepartment> {
    await connectToDatabase();

    const department = await Department.findById(departmentId);

    if (!department) {
      throw new AppError('القسم غير موجود', 404, 'DEPARTMENT_NOT_FOUND');
    }

    if (input.name && input.name !== department.name) {
      const existingDepartment = await Department.findOne({ name: input.name });
      if (existingDepartment) {
        throw new AppError('اسم القسم مستخدم بالفعل', 400, 'DEPARTMENT_NAME_EXISTS');
      }
    }

    if (input.code && input.code !== department.code) {
      const existingDepartment = await Department.findOne({ code: input.code });
      if (existingDepartment) {
        throw new AppError('رمز القسم مستخدم بالفعل', 400, 'DEPARTMENT_CODE_EXISTS');
      }
    }

    Object.assign(department, input);
    await department.save();

    await AuditLog.create({
      user: adminUser._id,
      action: 'update_department',
      entityType: 'Department',
      entityId: department._id.toString(),
      description: `تحديث القسم: ${department.name}`,
    });

    return department;
  }

  static async deleteDepartment(departmentId: string, adminUser: IUser): Promise<void> {
    await connectToDatabase();

    const department = await Department.findById(departmentId);

    if (!department) {
      throw new AppError('القسم غير موجود', 404, 'DEPARTMENT_NOT_FOUND');
    }

    // Check if department has users
    const userCount = await User.countDocuments({ department: departmentId });
    if (userCount > 0) {
      throw new AppError('لا يمكن حذف القسم لوجود مستخدمين مرتبطين به', 400, 'DEPARTMENT_HAS_USERS');
    }

    department.isActive = false;
    await department.save();

    await AuditLog.create({
      user: adminUser._id,
      action: 'delete_department',
      entityType: 'Department',
      entityId: department._id.toString(),
      description: `حذف القسم: ${department.name}`,
    });
  }

  static async listDepartments(page = 1, perPage = 10, filters: any = {}) {
    await connectToDatabase();

    const query: any = {};

    if (filters.isActive !== undefined) {
      query.isActive = filters.isActive;
    }

    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { code: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const total = await Department.countDocuments(query);
    const departments = await Department.find(query)
      .populate('manager', 'name username')
      .sort({ name: 1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    return { departments, total, page, perPage };
  }

  static async getAllDepartments() {
    await connectToDatabase();

    return Department.find({ isActive: true }).sort({ name: 1 });
  }

  static async getDepartmentById(departmentId: string): Promise<IDepartment> {
    await connectToDatabase();

    const department = await Department.findById(departmentId).populate('manager', 'name username email');

    if (!department) {
      throw new AppError('القسم غير موجود', 404, 'DEPARTMENT_NOT_FOUND');
    }

    return department;
  }
}