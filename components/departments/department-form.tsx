'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createDepartmentSchema, CreateDepartmentInput } from '@/lib/validations/department';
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

interface DepartmentFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function DepartmentForm({ open, onClose, onSuccess }: DepartmentFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateDepartmentInput>({
    resolver: zodResolver(createDepartmentSchema),
  });

  const onSubmit = async (data: CreateDepartmentInput) => {
    setLoading(true);
    try {
      const response = await axios.post('/api/departments', data);
      toast.success(response.data.message || 'تم إنشاء القسم بنجاح');
      reset();
      onSuccess();
      onClose();
    } catch (error: any) {
      const message = error.response?.data?.error || 'حدث خطأ أثناء إنشاء القسم';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>إنشاء قسم جديد</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">اسم القسم</label>
            <Input
              {...register('name')}
              placeholder="أدخل اسم القسم"
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">رمز القسم</label>
            <Input
              {...register('code')}
              placeholder="مثال: MAINT"
              className={errors.code ? 'border-red-500' : ''}
            />
            {errors.code && (
              <p className="mt-1 text-sm text-red-500">{errors.code.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">الوصف</label>
            <Textarea
              {...register('description')}
              placeholder="أدخل وصفاً للقسم"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              إنشاء القسم
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}