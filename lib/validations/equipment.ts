import { z } from 'zod';

export const createEquipmentSchema = z.object({
  name: z.string().min(2, 'اسم المعدة يجب أن يكون أكثر من حرفين').max(200, 'اسم المعدة يجب أن يكون أقل من 200 حرف'),
  identificationNumber: z.string().min(1, 'رقم التعريف مطلوب').max(100, 'رقم التعريف يجب أن يكون أقل من 100 حرف'),
  type: z.string().min(1, 'نوع المعدة مطلوب').max(100, 'نوع المعدة يجب أن يكون أقل من 100 حرف'),
  location: z.string().max(200, 'الموقع يجب أن يكون أقل من 200 حرف').optional(),
  department: z.string().optional(),
  status: z.enum(['operational', 'maintenance', 'broken', 'inactive']).optional(),
  description: z.string().max(1000, 'الوصف يجب أن يكون أقل من 1000 حرف').optional(),
});

export const updateEquipmentSchema = z.object({
  name: z.string().min(2, 'اسم المعدة يجب أن يكون أكثر من حرفين').max(200, 'اسم المعدة يجب أن يكون أقل من 200 حرف').optional(),
  identificationNumber: z.string().min(1, 'رقم التعريف مطلوب').max(100, 'رقم التعريف يجب أن يكون أقل من 100 حرف').optional(),
  type: z.string().min(1, 'نوع المعدة مطلوب').max(100, 'نوع المعدة يجب أن يكون أقل من 100 حرف').optional(),
  location: z.string().max(200, 'الموقع يجب أن يكون أقل من 200 حرف').optional(),
  department: z.string().optional(),
  status: z.enum(['operational', 'maintenance', 'broken', 'inactive']).optional(),
  description: z.string().max(1000, 'الوصف يجب أن يكون أقل من 1000 حرف').optional(),
  isActive: z.boolean().optional(),
});

export const listEquipmentSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce.number().int().positive().max(100).default(10),
  type: z.string().optional(),
  department: z.string().optional(),
  status: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
  search: z.string().optional(),
});

export type CreateEquipmentInput = z.infer<typeof createEquipmentSchema>;
export type UpdateEquipmentInput = z.infer<typeof updateEquipmentSchema>;
export type ListEquipmentInput = z.infer<typeof listEquipmentSchema>;