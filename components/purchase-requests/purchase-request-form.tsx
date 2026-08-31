'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createPurchaseRequestSchema, CreatePurchaseRequestInput } from '@/lib/validations/purchase-request';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import axios from 'axios';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface PurchaseRequestFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function PurchaseRequestForm({ open, onClose, onSuccess }: PurchaseRequestFormProps) {
  const [spareParts, setSpareParts] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<CreatePurchaseRequestInput>({
    resolver: zodResolver(createPurchaseRequestSchema),
  });

  useEffect(() => {
    if (open) {
      fetchSpareParts();
    }
  }, [open]);

  const fetchSpareParts = async () => {
    try {
      const response = await axios.get('/api/spare-parts?perPage=100');
      setSpareParts(response.data.data.spareParts);
    } catch (error) {
      console.error('Failed to fetch spare parts:', error);
    }
  };

  const onSubmit = async (data: CreatePurchaseRequestInput) => {
    setSubmitting(true);
    try {
      const response = await axios.post('/api/purchase-requests', data);
      toast.success(response.data.message || 'تم إنشاء طلب الشراء بنجاح');
      reset();
      onSuccess();
      onClose();
    } catch (error: any) {
      const message = error.response?.data?.error || 'حدث خطأ أثناء إنشاء طلب الشراء';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>إنشاء طلب شراء</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">قطعة الغيار</label>
            <Select onValueChange={(value) => setValue('sparePart', value)}>
              <SelectTrigger className={errors.sparePart ? 'border-red-500' : ''}>
                <SelectValue placeholder="اختر قطعة الغيار" />
              </SelectTrigger>
              <SelectContent>
                {spareParts.map((part) => (
                  <SelectItem key={part._id} value={part._id}>
                    {part.name} - {part.partNumber} (المتاح: {part.quantity - part.reservedQuantity})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.sparePart && (
              <p className="mt-1 text-sm text-red-500">{errors.sparePart.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">الكمية</label>
            <Input
              {...register('quantity', { valueAsNumber: true })}
              type="number"
              placeholder="أدخل الكمية المطلوبة"
              className={errors.quantity ? 'border-red-500' : ''}
            />
            {errors.quantity && (
              <p className="mt-1 text-sm text-red-500">{errors.quantity.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">الأولوية</label>
            <Select onValueChange={(value) => setValue('priority', value)}>
              <SelectTrigger className={errors.priority ? 'border-red-500' : ''}>
                <SelectValue placeholder="اختر الأولوية" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">منخفضة</SelectItem>
                <SelectItem value="medium">متوسطة</SelectItem>
                <SelectItem value="high">عالية</SelectItem>
                <SelectItem value="critical">حرجة</SelectItem>
              </SelectContent>
            </Select>
            {errors.priority && (
              <p className="mt-1 text-sm text-red-500">{errors.priority.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">ملاحظات</label>
            <Textarea
              {...register('notes')}
              placeholder="أدخل ملاحظات إضافية"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              إنشاء طلب الشراء
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}