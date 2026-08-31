'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createRequestSchema, CreateRequestInput } from '@/lib/validations/request';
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
import { PRIORITIES, PRIORITY_LABELS } from '@/lib/constants/priorities';
import axios from 'axios';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface RequestFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function RequestForm({ open, onClose, onSuccess }: RequestFormProps) {
  const [departments, setDepartments] = useState<any[]>([]);
  const [equipment, setEquipment] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<CreateRequestInput>({
    resolver: zodResolver(createRequestSchema),
  });

  useEffect(() => {
    if (open) {
      fetchDepartments();
      fetchEquipment();
    }
  }, [open]);

  const fetchDepartments = async () => {
    try {
      const response = await axios.get('/api/departments');
      setDepartments(response.data.data.departments);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  const fetchEquipment = async () => {
    try {
      const response = await axios.get('/api/equipment');
      setEquipment(response.data.data.equipment);
    } catch (error) {
      console.error('Failed to fetch equipment:', error);
    }
  };

  const onSubmit = async (data: CreateRequestInput) => {
    setLoading(true);
    try {
      const response = await axios.post('/api/requests', data);
      toast.success(response.data.message || 'تم إنشاء الطلب بنجاح');
      reset();
      onSuccess();
      onClose();
    } catch (error: any) {
      const message = error.response?.data?.error || 'حدث خطأ أثناء إنشاء الطلب';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>إنشاء طلب جديد</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">عنوان الطلب</label>
            <Input
              {...register('title')}
              placeholder="أدخل عنوان الطلب"
              className={errors.title ? 'border-red-500' : ''}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">وصف الطلب</label>
            <Textarea
              {...register('description')}
              placeholder="أدخل وصفاً تفصيلياً للطلب"
              rows={4}
              className={errors.description ? 'border-red-500' : ''}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-2">القسم</label>
              <Select
                onValueChange={(value) => setValue('department', value)}
              >
                <SelectTrigger className={errors.department ? 'border-red-500' : ''}>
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
              {errors.department && (
                <p className="mt-1 text-sm text-red-500">{errors.department.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">الأولوية</label>
              <Select
                onValueChange={(value) => setValue('priority', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر الأولوية" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(PRIORITIES).map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {PRIORITY_LABELS[priority]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.priority && (
                <p className="mt-1 text-sm text-red-500">{errors.priority.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">المعدة (اختياري)</label>
              <Select
                onValueChange={(value) => setValue('equipment', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر المعدة" />
                </SelectTrigger>
                <SelectContent>
                  {equipment.map((eq) => (
                    <SelectItem key={eq._id} value={eq._id}>
                      {eq.name} - {eq.identificationNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">الموعد النهائي (اختياري)</label>
              <Input
                type="date"
                {...register('dueDate')}
                className={errors.dueDate ? 'border-red-500' : ''}
              />
              {errors.dueDate && (
                <p className="mt-1 text-sm text-red-500">{errors.dueDate.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              إنشاء الطلب
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}