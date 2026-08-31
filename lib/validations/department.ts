import { z } from 'zod';

export const createDepartmentSchema = z.object({
  name: z.string().min(2, 'اسم القسم يجب أن يكون أكثر من حرفين').max(100, 'اسم القسم يجب أن يكون أقل من 100 حرف'),
  code: z
    .string()
    .min(2, 'رمز القسم يجب أن يكون أكثر من حرفين')
    .max(20, 'رمز القسم يجب أن يكون أقل من 20 حرف')
    .regex(/^[A-Z0-9_]+$/, 'رمز القسم يجب أن يحتوي على أحرف إنجليزية كبيرة وأرقام فقط'),
  description: z.string().max(500, 'الوصف يجب أن يكون أقل من 500 حرف').optional(),
  manager: z.string().optional(),
});

export const updateDepartmentSchema = z.object({
  name: z.string().min(2, 'اسم القسم يجب أن يكون أكثر من حرفين').max(100, 'اسم القسم يجب أن يكون أقل من 100 حرف').optional(),
  code: z
    .string()
    .min(2, 'رمز القسم يجب أن يكون أكثر من حرفين')
    .max(20, 'رمز القسم يجب أن يكون أقل من 20 حرف')
    .regex(/^[A-Z0-9_]+$/, 'رمز القسم يجب أن يحتوي على أحرف إنجليزية كبيرة وأرقام فقط')
    .optional(),
  description: z.string().max(500, 'الوصف يجب أن يكون أقل من 500 حرف').optional(),
  manager: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const listDepartmentsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce.number().int().positive().max(100).default(10),
  isActive: z.coerce.boolean().optional(),
  search: z.string().optional(),
});

export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;
export type ListDepartmentsInput = z.infer<typeof listDepartmentsSchema>;