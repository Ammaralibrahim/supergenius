import { z } from 'zod';
import { ROLES } from '@/lib/constants/roles';

export const createUserSchema = z.object({
  name: z.string().min(2, 'الاسم يجب أن يكون أكثر من حرفين').max(100, 'الاسم يجب أن يكون أقل من 100 حرف'),
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  username: z
    .string()
    .min(3, 'اسم المستخدم يجب أن يكون أكثر من 3 أحرف')
    .max(50, 'اسم المستخدم يجب أن يكون أقل من 50 حرف')
    .regex(/^[a-zA-Z0-9_]+$/, 'اسم المستخدم يجب أن يحتوي على أحرف إنجليزية وأرقام فقط'),
  password: z
    .string()
    .min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل')
    .max(72, 'كلمة المرور يجب أن تكون أقل من 72 حرف')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'كلمة المرور يجب أن تحتوي على أحرف كبيرة وصغيرة وأرقام'),
  role: z.enum(Object.values(ROLES) as [string, ...string[]]),
  department: z.string().optional(),
  position: z.string().max(100, 'المسمى الوظيفي يجب أن يكون أقل من 100 حرف').optional(),
  phone: z.string().regex(/^[0-9+\-\s()]+$/, 'رقم الهاتف غير صحيح').optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(2, 'الاسم يجب أن يكون أكثر من حرفين').max(100, 'الاسم يجب أن يكون أقل من 100 حرف').optional(),
  email: z.string().email('البريد الإلكتروني غير صحيح').optional(),
  username: z
    .string()
    .min(3, 'اسم المستخدم يجب أن يكون أكثر من 3 أحرف')
    .max(50, 'اسم المستخدم يجب أن يكون أقل من 50 حرف')
    .regex(/^[a-zA-Z0-9_]+$/, 'اسم المستخدم يجب أن يحتوي على أحرف إنجليزية وأرقام فقط')
    .optional(),
  role: z.enum(Object.values(ROLES) as [string, ...string[]]).optional(),
  department: z.string().optional(),
  position: z.string().max(100, 'المسمى الوظيفي يجب أن يكون أقل من 100 حرف').optional(),
  phone: z.string().regex(/^[0-9+\-\s()]+$/, 'رقم الهاتف غير صحيح').optional(),
  isActive: z.boolean().optional(),
});

export const listUsersSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce.number().int().positive().max(100).default(10),
  role: z.string().optional(),
  department: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
  search: z.string().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListUsersInput = z.infer<typeof listUsersSchema>;