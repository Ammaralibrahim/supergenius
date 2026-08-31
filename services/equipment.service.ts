import { Equipment, IEquipment } from '@/models/Equipment';
import { AppError } from '@/lib/utils/errors';
import { connectToDatabase } from '@/lib/db/mongoose';
import { AuditLog } from '@/models/AuditLog';
import { IUser } from '@/models/User';

export interface CreateEquipmentInput {
  name: string;
  identificationNumber: string;
  type: string;
  location?: string;
  department?: string;
  status?: 'operational' | 'maintenance' | 'broken' | 'inactive';
  description?: string;
}

export interface UpdateEquipmentInput {
  name?: string;
  identificationNumber?: string;
  type?: string;
  location?: string;
  department?: string;
  status?: 'operational' | 'maintenance' | 'broken' | 'inactive';
  description?: string;
  isActive?: boolean;
}

export class EquipmentService {
  static async createEquipment(input: CreateEquipmentInput, currentUser: IUser): Promise<IEquipment> {
    await connectToDatabase();

    const existingEquipment = await Equipment.findOne({
      identificationNumber: input.identificationNumber,
    });

    if (existingEquipment) {
      throw new AppError('رقم التعريف مستخدم بالفعل', 400, 'EQUIPMENT_EXISTS');
    }

    const equipment = await Equipment.create(input);

    await AuditLog.create({
      user: currentUser._id,
      action: 'create_equipment',
      entityType: 'Equipment',
      entityId: equipment._id.toString(),
      description: `إنشاء معدة جديدة: ${equipment.name}`,
    });

    return equipment;
  }

  static async updateEquipment(
    equipmentId: string,
    input: UpdateEquipmentInput,
    currentUser: IUser
  ): Promise<IEquipment> {
    await connectToDatabase();

    const equipment = await Equipment.findById(equipmentId);

    if (!equipment) {
      throw new AppError('المعدة غير موجودة', 404, 'EQUIPMENT_NOT_FOUND');
    }

    if (input.identificationNumber && input.identificationNumber !== equipment.identificationNumber) {
      const existingEquipment = await Equipment.findOne({
        identificationNumber: input.identificationNumber,
      });
      if (existingEquipment) {
        throw new AppError('رقم التعريف مستخدم بالفعل', 400, 'EQUIPMENT_ID_EXISTS');
      }
    }

    Object.assign(equipment, input);
    await equipment.save();

    await AuditLog.create({
      user: currentUser._id,
      action: 'update_equipment',
      entityType: 'Equipment',
      entityId: equipment._id.toString(),
      description: `تحديث المعدة: ${equipment.name}`,
    });

    return equipment;
  }

  static async deleteEquipment(equipmentId: string, currentUser: IUser): Promise<void> {
    await connectToDatabase();

    const equipment = await Equipment.findById(equipmentId);

    if (!equipment) {
      throw new AppError('المعدة غير موجودة', 404, 'EQUIPMENT_NOT_FOUND');
    }

    equipment.isActive = false;
    await equipment.save();

    await AuditLog.create({
      user: currentUser._id,
      action: 'delete_equipment',
      entityType: 'Equipment',
      entityId: equipment._id.toString(),
      description: `حذف المعدة: ${equipment.name}`,
    });
  }

  static async listEquipment(page = 1, perPage = 10, filters: any = {}) {
    await connectToDatabase();

    const query: any = {};

    if (filters.type) {
      query.type = filters.type;
    }

    if (filters.department) {
      query.department = filters.department;
    }

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.isActive !== undefined) {
      query.isActive = filters.isActive;
    }

    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { identificationNumber: { $regex: filters.search, $options: 'i' } },
        { type: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const total = await Equipment.countDocuments(query);
    const equipment = await Equipment.find(query)
      .populate('department', 'name code')
      .sort({ name: 1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    return { equipment, total, page, perPage };
  }

  static async getAllEquipment() {
    await connectToDatabase();

    return Equipment.find({ isActive: true }).sort({ name: 1 });
  }

  static async getEquipmentById(equipmentId: string): Promise<IEquipment> {
    await connectToDatabase();

    const equipment = await Equipment.findById(equipmentId).populate('department', 'name code');

    if (!equipment) {
      throw new AppError('المعدة غير موجودة', 404, 'EQUIPMENT_NOT_FOUND');
    }

    return equipment;
  }
}