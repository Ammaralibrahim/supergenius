'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createEquipmentSchema, CreateEquipmentInput } from '@/lib/validations/equipment';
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

interface EquipmentFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function EquipmentForm({ open, onClose, onSuccess }: EquipmentFormProps) {
  const [departments, setDepartments] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<CreateEquipmentInput>({
    resolver: zodResolver(createEquipmentSchema),
  });

  useEffect(() => {
    if (open) {
      fetchDepartments();
    }
  }, [open]);

  const fetchDepartments = async () => {
    try {
      const response = await axios.get('/api/departments?perPage=100');
      setDepartments(response.data.data.departments);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  const onSubmit = async (data: CreateEquipmentInput) => {
    setSubmitting(true);
    try {
      const response = await axios.post('/api/equipment', data);
      toast.success(response.data.message || 'تم إنشاء المعدة بنجاح');
      reset();
      onSuccess();
      onClose();
    } catch (error: any) {
      const message = error.response?.data?.error || 'حدث خطأ أثناء إنشاء المعدة';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>إنشاء معدة جديدة</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-2">اسم المعدة</label>
              <Input
                {...register('name')}
                placeholder="أدخل اسم المعدة"
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">رقم التعريف</label>
              <Input
                {...register('identificationNumber')}
                placeholder="أدخل رقم التعريف"
                className={errors.identificationNumber ? 'border-red-500' : ''}
              />
              {errors.identificationNumber && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.identificationNumber.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">النوع</label>
              <Input
                {...register('type')}
                placeholder="أدخل نوع المعدة"
                className={errors.type ? 'border-red-500' : ''}
              />
              {errors.type && (
                <p className="mt-1 text-sm text-red-500">{errors.type.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">الموقع</label>
              <Input
                {...register('location')}
                placeholder="أدخل موقع المعدة"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">القسم</label>
              <Select onValueChange={(value) => setValue('department', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر القسم" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept._id} value={dept._id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">الحالة</label>
              <Select onValueChange={(value) => setValue('status', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر الحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="operational">تشغيلية</SelectItem>
                  <SelectItem value="maintenance">قيد الصيانة</SelectItem>
                  <SelectItem value="broken">معطلة</SelectItem>
                  <SelectItem value="inactive">غير نشطة</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">الوصف</label>
            <Textarea
              {...register('description')}
              placeholder="أدخل وصفاً للمعدة"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              إنشاء المعدة
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}