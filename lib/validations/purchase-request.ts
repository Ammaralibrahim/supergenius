import { z } from 'zod';

export const createPurchaseRequestSchema = z.object({
  sparePart: z.string().min(1, 'قطعة الغيار مطلوبة'),
  quantity: z.number().min(1, 'الكمية يجب أن تكون أكثر من صفر'),
  relatedRequest: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  notes: z.string().max(1000, 'الملاحظات يجب أن تكون أقل من 1000 حرف').optional(),
});

export const updatePurchaseRequestSchema = z.object({
  status: z.enum(['new', 'under_review', 'approved', 'rejected', 'ordered', 'received', 'closed']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  notes: z.string().max(1000, 'الملاحظات يجب أن تكون أقل من 1000 حرف').optional(),
});

export const listPurchaseRequestsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce.number().int().positive().max(100).default(10),
  status: z.string().optional(),
  priority: z.string().optional(),
  search: z.string().optional(),
});

export type CreatePurchaseRequestInput = z.infer<typeof createPurchaseRequestSchema>;
export type UpdatePurchaseRequestInput = z.infer<typeof updatePurchaseRequestSchema>;
export type ListPurchaseRequestsInput = z.infer<typeof listPurchaseRequestsSchema>;