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
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createSparePartSchema, CreateSparePartInput } from '@/lib/validations/spare-part';
import { useDebounce } from '@/hooks/use-debounce';
import axios from 'axios';
import { toast } from 'sonner';
import { Loader2, Plus, Search, AlertTriangle } from 'lucide-react';

export default function SparePartsPage() {
  const [spareParts, setSpareParts] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showLowStock, setShowLowStock] = useState(false);
  const debouncedSearch = useDebounce(search, 500);
  const perPage = 10;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateSparePartInput>({
    resolver: zodResolver(createSparePartSchema),
  });

  useEffect(() => {
    fetchSpareParts();
  }, [page, debouncedSearch, showLowStock]);

  const fetchSpareParts = async () => {
    setLoading(true);
    try {
      const params: any = { page, perPage };
      if (debouncedSearch) params.search = debouncedSearch;
      if (showLowStock) params.lowStock = 'true';
      const response = await axios.get('/api/spare-parts', { params });
      setSpareParts(response.data.data.spareParts);
      setTotal(response.data.data.total);
    } catch (error) {
      console.error('Failed to fetch spare parts:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: CreateSparePartInput) => {
    setSubmitting(true);
    try {
      const response = await axios.post('/api/spare-parts', data);
      toast.success(response.data.message || 'تم إنشاء قطعة الغيار بنجاح');
      reset();
      setShowForm(false);
      fetchSpareParts();
    } catch (error: any) {
      const message = error.response?.data?.error || 'حدث خطأ أثناء إنشاء قطعة الغيار';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>قطع الغيار</CardTitle>
        <div className="flex gap-2">
          <Button
            variant={showLowStock ? 'secondary' : 'outline'}
            onClick={() => setShowLowStock(!showLowStock)}
          >
            <AlertTriangle className="ml-2 h-4 w-4" />
            مخزون منخفض
          </Button>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="ml-2 h-4 w-4" />
            قطعة جديدة
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="بحث عن قطعة غيار..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-9 max-w-md"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : spareParts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            لا توجد قطع غيار
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رقم القطعة</TableHead>
                <TableHead>الاسم</TableHead>
                <TableHead>الفئة</TableHead>
                <TableHead>الكمية</TableHead>
                <TableHead>الحد الأدنى</TableHead>
                <TableHead>الوحدة</TableHead>
                <TableHead>الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {spareParts.map((part) => {
                const isLowStock = part.quantity <= part.minimumStock;
                return (
                  <TableRow key={part._id}>
                    <TableCell className="font-medium">{part.partNumber}</TableCell>
                    <TableCell>{part.name}</TableCell>
                    <TableCell>{part.category}</TableCell>
                    <TableCell>{part.quantity}</TableCell>
                    <TableCell>{part.minimumStock}</TableCell>
                    <TableCell>{part.unit}</TableCell>
                    <TableCell>
                      {isLowStock ? (
                        <Badge className="bg-red-100 text-red-800">
                          مخزون منخفض
                        </Badge>
                      ) : (
                        <Badge className="bg-green-100 text-green-800">
                          متوفر
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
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
              <Input
                {...register('description')}
                placeholder="أدخل وصفاً للقطعة"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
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
    </Card>
  );
}