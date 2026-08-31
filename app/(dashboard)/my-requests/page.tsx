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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { REQUEST_STATUS_LABELS, REQUEST_STATUS_COLORS } from '@/lib/constants/request-status';
import { PRIORITY_LABELS, PRIORITY_COLORS } from '@/lib/constants/priorities';
import { formatDate } from '@/lib/utils/date';
import axios from 'axios';
import { Loader2 } from 'lucide-react';

export default function MyRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const fetchMyRequests = async () => {
    try {
      const response = await axios.get('/api/dashboard');
      setRequests(response.data.data.myRequests || []);
    } catch (error) {
      console.error('Failed to fetch my requests:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>طلباتي</CardTitle>
      </CardHeader>
      <CardContent>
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
                <TableHead>المسؤول</TableHead>
                <TableHead>تاريخ الإنشاء</TableHead>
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
                  <TableCell>{request.assignedTo?.name || '-'}</TableCell>
                  <TableCell>{formatDate(request.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}