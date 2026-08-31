'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { REQUEST_STATUS, REQUEST_STATUS_LABELS, REQUEST_STATUS_COLORS } from '@/lib/constants/request-status';
import { PRIORITIES, PRIORITY_LABELS, PRIORITY_COLORS } from '@/lib/constants/priorities';
import { formatDate, isOverdue } from '@/lib/utils/date';
import { useDebounce } from '@/hooks/use-debounce';
import axios from 'axios';
import { Loader2, Plus, Search } from 'lucide-react';
import { RequestForm } from './request-form';

export function RequestList() {
  const [requests, setRequests] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [showForm, setShowForm] = useState(false);
  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    fetchRequests();
  }, [page, perPage, status, priority, debouncedSearch]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params: any = { page, perPage };
      if (debouncedSearch) params.search = debouncedSearch;
      if (status) params.status = status;
      if (priority) params.priority = priority;

      const response = await axios.get('/api/requests', { params });
      setRequests(response.data.data.requests);
      setTotal(response.data.data.total);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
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
              placeholder="بحث..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-9 w-full md:w-64"
            />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-full md:w-40">
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">الكل</SelectItem>
              {Object.values(REQUEST_STATUS).map((s) => (
                <SelectItem key={s} value={s}>
                  {REQUEST_STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger className="w-full md:w-40">
              <SelectValue placeholder="الأولوية" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">الكل</SelectItem>
              {Object.values(PRIORITIES).map((p) => (
                <SelectItem key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="ml-2 h-4 w-4" />
          طلب جديد
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          لا توجد طلبات
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>رقم الطلب</TableHead>
              <TableHead>العنوان</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead>الأولوية</TableHead>
              <TableHead>القسم</TableHead>
              <TableHead>المسؤول</TableHead>
              <TableHead>تاريخ الإنشاء</TableHead>
              <TableHead>الموعد النهائي</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((request) => (
              <TableRow key={request._id}>
                <TableCell>
                  <Link
                    href={`/requests/${request._id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {request.requestNumber}
                  </Link>
                </TableCell>
                <TableCell className="max-w-xs truncate">{request.title}</TableCell>
                <TableCell>
                  <Badge className={REQUEST_STATUS_COLORS[request.status]}>
                    {REQUEST_STATUS_LABELS[request.status]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={PRIORITY_COLORS[request.priority]}>
                    {PRIORITY_LABELS[request.priority]}
                  </Badge>
                </TableCell>
                <TableCell>{request.department?.name || '-'}</TableCell>
                <TableCell>{request.assignedTo?.name || '-'}</TableCell>
                <TableCell>{formatDate(request.createdAt)}</TableCell>
                <TableCell>
                  {request.dueDate ? (
                    <span className={isOverdue(request.dueDate) ? 'text-red-600 font-medium' : ''}>
                      {formatDate(request.dueDate)}
                    </span>
                  ) : '-'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            إجمالي {total} طلب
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

      <RequestForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSuccess={fetchRequests}
      />
    </div>
  );
}