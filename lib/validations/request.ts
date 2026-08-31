import { z } from 'zod';
import { REQUEST_STATUS } from '@/lib/constants/request-status';
import { PRIORITIES } from '@/lib/constants/priorities';
import { DELAY_REASONS } from '@/lib/constants/delay-reasons';

export const createRequestSchema = z.object({
  title: z.string().min(3, 'عنوان الطلب يجب أن يكون أكثر من 3 أحرف').max(200, 'عنوان الطلب يجب أن يكون أقل من 200 حرف'),
  description: z.string().min(10, 'وصف الطلب يجب أن يكون أكثر من 10 أحرف').max(2000, 'وصف الطلب يجب أن يكون أقل من 2000 حرف'),
  department: z.string().min(1, 'القسم مطلوب'),
  equipment: z.string().optional(),
  priority: z.enum(Object.values(PRIORITIES) as [string, ...string[]]),
  dueDate: z.string().datetime().optional(),
  attachments: z.array(
    z.object({
      filename: z.string(),
      originalName: z.string(),
      mimeType: z.string(),
      size: z.number(),
      url: z.string(),
    })
  ).optional(),
});

export const updateRequestSchema = z.object({
  title: z.string().min(3, 'عنوان الطلب يجب أن يكون أكثر من 3 أحرف').max(200, 'عنوان الطلب يجب أن يكون أقل من 200 حرف').optional(),
  description: z.string().min(10, 'وصف الطلب يجب أن يكون أكثر من 10 أحرف').max(2000, 'وصف الطلب يجب أن يكون أقل من 2000 حرف').optional(),
  department: z.string().optional(),
  equipment: z.string().optional(),
  priority: z.enum(Object.values(PRIORITIES) as [string, ...string[]]).optional(),
  status: z.enum(Object.values(REQUEST_STATUS) as [string, ...string[]]).optional(),
  assignedTo: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  delayReason: z.enum(Object.values(DELAY_REASONS) as [string, ...string[]]).optional(),
  delayReasonDescription: z.string().max(500, 'وصف سبب التأخير يجب أن يكون أقل من 500 حرف').optional(),
  progress: z.number().min(0, 'نسبة الإنجاز لا يمكن أن تكون سالبة').max(100, 'نسبة الإنجاز لا يمكن أن تتجاوز 100').optional(),
});

export const listRequestsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce.number().int().positive().max(100).default(10),
  status: z.string().optional(),
  priority: z.string().optional(),
  department: z.string().optional(),
  assignedTo: z.string().optional(),
  search: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

export const addCommentSchema = z.object({
  content: z.string().min(1, 'نص التعليق مطلوب').max(1000, 'التعليق يجب أن يكون أقل من 1000 حرف'),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type UpdateRequestInput = z.infer<typeof updateRequestSchema>;
export type ListRequestsInput = z.infer<typeof listRequestsSchema>;
export type AddCommentInput = z.infer<typeof addCommentSchema>;