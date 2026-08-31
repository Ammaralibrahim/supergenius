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
import { Card, CardContent } from '@/components/ui/card';
import { formatDate } from '@/lib/utils/date';
import axios from 'axios';
import { Loader2, Plus } from 'lucide-react';
import { PurchaseRequestForm } from './purchase-request-form';

const PURCHASE_STATUS_LABELS: Record<string, string> = {
  new: 'جديد',
  under_review: 'قيد المراجعة',
  approved: 'موافق عليه',
  rejected: 'مرفوض',
  ordered: 'تم الطلب',
  received: 'تم الاستلام',
  closed: 'مغلق',
};

const PURCHASE_STATUS_COLORS: Record<string, string> = {
  new: 'bg-blue-100 text-blue-800',
  under_review: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  ordered: 'bg-purple-100 text-purple-800',
  received: 'bg-cyan-100 text-cyan-800',
  closed: 'bg-gray-100 text-gray-800',
};

const PURCHASE_PRIORITY_LABELS: Record<string, string> = {
  low: 'منخفضة',
  medium: 'متوسطة',
  high: 'عالية',
  critical: 'حرجة',
};

const PURCHASE_PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
};

export function PurchaseRequestList() {
  const [purchaseRequests, setPurchaseRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchPurchaseRequests();
  }, []);

  const fetchPurchaseRequests = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/purchase-requests?perPage=100');
      setPurchaseRequests(response.data.data.purchaseRequests);
    } catch (error) {
      console.error('Failed to fetch purchase requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await axios.put(`/api/purchase-requests/${id}`, { status });
      fetchPurchaseRequests();
    } catch (error) {
      console.error('Failed to update purchase request:', error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm(true)}>
          <Plus className="ml-2 h-4 w-4" />
          طلب شراء جديد
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : purchaseRequests.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          لا توجد طلبات شراء
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>رقم الطلب</TableHead>
              <TableHead>قطعة الغيار</TableHead>
              <TableHead>الكمية</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead>الأولوية</TableHead>
              <TableHead>تاريخ الإنشاء</TableHead>
              <TableHead>الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {purchaseRequests.map((pr) => (
              <TableRow key={pr._id}>
                <TableCell className="font-medium">{pr.requestNumber}</TableCell>
                <TableCell>{pr.sparePart?.name || '-'}</TableCell>
                <TableCell>{pr.quantity}</TableCell>
                <TableCell>
                  <Badge className={PURCHASE_STATUS_COLORS[pr.status]}>
                    {PURCHASE_STATUS_LABELS[pr.status]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={PURCHASE_PRIORITY_COLORS[pr.priority]}>
                    {PURCHASE_PRIORITY_LABELS[pr.priority]}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(pr.createdAt)}</TableCell>
                <TableCell>
                  <select
                    value={pr.status}
                    onChange={(e) => handleUpdateStatus(pr._id, e.target.value)}
                    className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                  >
                    {Object.entries(PURCHASE_STATUS_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <PurchaseRequestForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSuccess={fetchPurchaseRequests}
      />
    </div>
  );
}