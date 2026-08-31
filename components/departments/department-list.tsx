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
import { DepartmentForm } from './department-form';

export function DepartmentList() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const debouncedSearch = useDebounce(search, 500);
  const perPage = 10;

  useEffect(() => {
    fetchDepartments();
  }, [page, debouncedSearch]);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const params: any = { page, perPage };
      if (debouncedSearch) params.search = debouncedSearch;
      const response = await axios.get('/api/departments', { params });
      setDepartments(response.data.data.departments);
      setTotal(response.data.data.total);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا القسم؟')) return;
    
    try {
      await axios.delete(`/api/departments/${id}`);
      toast.success('تم حذف القسم بنجاح');
      fetchDepartments();
    } catch (error: any) {
      const message = error.response?.data?.error || 'حدث خطأ أثناء حذف القسم';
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
            placeholder="بحث عن قسم..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-9 w-full md:w-64"
          />
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="ml-2 h-4 w-4" />
          قسم جديد
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : departments.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          لا توجد أقسام
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>اسم القسم</TableHead>
              <TableHead>الرمز</TableHead>
              <TableHead>المدير</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead>الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {departments.map((department) => (
              <TableRow key={department._id}>
                <TableCell className="font-medium">{department.name}</TableCell>
                <TableCell>{department.code}</TableCell>
                <TableCell>{department.manager?.name || '-'}</TableCell>
                <TableCell>
                  <Badge variant={department.isActive ? 'default' : 'secondary'}>
                    {department.isActive ? 'نشط' : 'غير نشط'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(department._id)}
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
            إجمالي {total} قسم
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

      <DepartmentForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSuccess={fetchDepartments}
      />
    </div>
  );
}