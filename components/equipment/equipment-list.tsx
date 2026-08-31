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
import { Card, CardContent } from '@/components/ui/card';
import { useDebounce } from '@/hooks/use-debounce';
import axios from 'axios';
import { toast } from 'sonner';
import { Loader2, Search, Plus } from 'lucide-react';
import { EquipmentForm } from './equipment-form';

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

export function EquipmentList() {
  const [equipment, setEquipment] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const debouncedSearch = useDebounce(search, 500);
  const perPage = 10;

  useEffect(() => {
    fetchEquipment();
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
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="بحث عن معدة..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-9 w-full md:w-64"
          />
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="ml-2 h-4 w-4" />
          معدة جديدة
        </Button>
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
          <div className="text-sm text-muted-foreground">
            إجمالي {total} معدة
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              السابق
            </Button>
            <span className="flex items-center text-sm">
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
        </div>
      )}

      <EquipmentForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSuccess={fetchEquipment}
      />
    </div>
  );
}