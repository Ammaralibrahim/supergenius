'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { REQUEST_STATUS_LABELS, REQUEST_STATUS_COLORS } from '@/lib/constants/request-status';
import { PRIORITY_LABELS, PRIORITY_COLORS } from '@/lib/constants/priorities';
import { formatDate } from '@/lib/utils/date';
import { ArrowLeft } from 'lucide-react';

interface RecentRequestsProps {
  requests: any[];
}

export function RecentRequests({ requests }: RecentRequestsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          آخر الطلبات
          <Link
            href="/requests"
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            عرض الكل
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {requests.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            لا توجد طلبات
          </div>
        ) : (
          <div className="space-y-2">
            {requests.map((request) => (
              <Link
                key={request._id}
                href={`/requests/${request._id}`}
                className="flex items-center justify-between rounded-lg border p-3 hover:bg-accent transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{request.requestNumber}</span>
                    <Badge className={PRIORITY_COLORS[request.priority]}>
                      {PRIORITY_LABELS[request.priority]}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground truncate">
                    {request.title}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={REQUEST_STATUS_COLORS[request.status]}>
                    {REQUEST_STATUS_LABELS[request.status]}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(request.createdAt)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}