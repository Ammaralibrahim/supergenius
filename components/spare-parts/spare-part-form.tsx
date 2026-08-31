'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createSparePartSchema, CreateSparePartInput } from '@/lib/validations/spare-part';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import axios from 'axios';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface SparePartFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function SparePartForm({ open, onClose, onSuccess }: SparePartFormProps) {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateSparePartInput>({
    resolver: zodResolver(createSparePartSchema),
  });

  const onSubmit = async (data: CreateSparePartInput) => {
    setSubmitting(true);
    try {
      const response = await axios.post('/api/spare-parts', data);
      toast.success(response.data.message || 'تم إنشاء قطعة الغيار بنجاح');
      reset();
      onSuccess();
      onClose();
    } catch (error: any) {
      const message = error.response?.data?.error || 'حدث خطأ أثناء إنشاء قطعة الغيار';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>إنشاء قطعة غيار جديدة</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-2">رقم القطعة</label>
              <Input
                {...register('partNumber')}
                placeholder="أدخل رقم القطعة"
                className={errors.partNumber ? 'border-red-500' : ''}
              />
              {errors.partNumber && (
                <p className="mt-1 text-sm text-red-500">{errors.partNumber.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">اسم القطعة</label>
              <Input
                {...register('name')}
                placeholder="أدخل اسم القطعة"
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">الفئة</label>
              <Input
                {...register('category')}
                placeholder="أدخل الفئة"
                className={errors.category ? 'border-red-500' : ''}
              />
              {errors.category && (
                <p className="mt-1 text-sm text-red-500">{errors.category.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">الكمية</label>
              <Input
                {...register('quantity', { valueAsNumber: true })}
                type="number"
                placeholder="أدخل الكمية"
                className={errors.quantity ? 'border-red-500' : ''}
              />
              {errors.quantity && (
                <p className="mt-1 text-sm text-red-500">{errors.quantity.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">الحد الأدنى</label>
              <Input
                {...register('minimumStock', { valueAsNumber: true })}
                type="number"
                placeholder="أدخل الحد الأدنى"
                className={errors.minimumStock ? 'border-red-500' : ''}
              />
              {errors.minimumStock && (
                <p className="mt-1 text-sm text-red-500">{errors.minimumStock.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">الوحدة</label>
              <Input
                {...register('unit')}
                placeholder="مثال: قطعة، متر، كجم"
                className={errors.unit ? 'border-red-500' : ''}
              />
              {errors.unit && (
                <p className="mt-1 text-sm text-red-500">{errors.unit.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">الموقع</label>
              <Input
                {...register('location')}
                placeholder="أدخل موقع التخزين"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">الوصف</label>
            <Textarea
              {...register('description')}
              placeholder="أدخل وصفاً للقطعة"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              إنشاء القطعة
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}