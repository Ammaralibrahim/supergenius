'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createEquipmentSchema, CreateEquipmentInput } from '@/lib/validations/equipment';
import { useDebounce } from '@/hooks/use-debounce';
import axios from 'axios';
import { toast } from 'sonner';
import { Loader2, Plus, Search } from 'lucide-react';

const EQUIPMENT_STATUS_LABELS: Record<string, string> = {
  operational: 'تشغيلية',
  maintenance: 'قيد الصيانة',
  broken: 'معطلة',
  inactive: 'غير نشطة',
};

const EQUIPMENT_STATUS_COLORS: Record<string, string> = {
  operational: 'bg-green-100 text-green-800',
  maintenance: 'bg-yellow-100 text-yellow-800',
  broken: 'bg-red-100 text-red-800',
  inactive: 'bg-gray-100 text-gray-800',
};

export default function EquipmentPage() {
  const [equipment, setEquipment] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const debouncedSearch = useDebounce(search, 500);
  const perPage = 10;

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
    fetchEquipment();
    fetchDepartments();
  }, [page, debouncedSearch]);

  const fetchEquipment = async () => {
    setLoading(true);
    try {
      const params: any = { page, perPage };
      if (debouncedSearch) params.search = debouncedSearch;
      const response = await axios.get('/api/equipment', { params });
      setEquipment(response.data.data.equipment);
      setTotal(response.data.data.total);
    } catch (error) {
      console.error('Failed to fetch equipment:', error);
    } finally {
      setLoading(false);
    }
  };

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
      setShowForm(false);
      fetchEquipment();
    } catch (error: any) {
      const message = error.response?.data?.error || 'حدث خطأ أثناء إنشاء المعدة';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه المعدة؟')) return;
    
    try {
      await axios.delete(`/api/equipment/${id}`);
      toast.success('تم حذف المعدة بنجاح');
      fetchEquipment();
    } catch (error: any) {
      const message = error.response?.data?.error || 'حدث خطأ أثناء حذف المعدة';
      toast.error(message);
    }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>المعدات</CardTitle>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="ml-2 h-4 w-4" />
          معدة جديدة
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="بحث عن معدة..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-9 max-w-md"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : equipment.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            لا توجد معدات
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم المعدة</TableHead>
                <TableHead>رقم التعريف</TableHead>
                <TableHead>النوع</TableHead>
                <TableHead>الموقع</TableHead>
                <TableHead>القسم</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {equipment.map((eq) => (
                <TableRow key={eq._id}>
                  <TableCell className="font-medium">{eq.name}</TableCell>
                  <TableCell>{eq.identificationNumber}</TableCell>
                  <TableCell>{eq.type}</TableCell>
                  <TableCell>{eq.location || '-'}</TableCell>
                  <TableCell>{eq.department?.name || '-'}</TableCell>
                  <TableCell>
                    <Badge className={EQUIPMENT_STATUS_COLORS[eq.status]}>
                      {EQUIPMENT_STATUS_LABELS[eq.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(eq._id)}
                    >
                      حذف
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              السابق
            </Button>
            <span className="text-sm">
              صفحة {page} من {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
            >
              التالي
            </Button>
          </div>
        )}
      </CardContent>

      <Dialog open={showForm} onOpenChange={setShowForm}>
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
              <Input
                {...register('description')}
                placeholder="أدخل وصفاً للمعدة"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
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
    </Card>
  );
}