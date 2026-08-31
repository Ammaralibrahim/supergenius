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
import { Loader2, Search, Plus, AlertTriangle } from 'lucide-react';
import { SparePartForm } from './spare-part-form';

export function SparePartList() {
  const [spareParts, setSpareParts] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showLowStock, setShowLowStock] = useState(false);
  const debouncedSearch = useDebounce(search, 500);
  const perPage = 10;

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

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="بحث عن قطعة غيار..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-9 w-full md:w-64"
            />
          </div>
          <Button
            variant={showLowStock ? 'secondary' : 'outline'}
            onClick={() => setShowLowStock(!showLowStock)}
          >
            <AlertTriangle className="ml-2 h-4 w-4" />
            مخزون منخفض
          </Button>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="ml-2 h-4 w-4" />
          قطعة جديدة
        </Button>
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
          <div className="text-sm text-muted-foreground">
            إجمالي {total} قطعة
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

      <SparePartForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSuccess={fetchSpareParts}
      />
    </div>
  );
}