'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { REQUEST_STATUS_LABELS, REQUEST_STATUS_COLORS } from '@/lib/constants/request-status';
import { PRIORITY_LABELS, PRIORITY_COLORS } from '@/lib/constants/priorities';
import { formatDate, isOverdue } from '@/lib/utils/date';
import { AlertTriangle } from 'lucide-react';

interface NeedsAttentionProps {
  requests: any[];
}

export function NeedsAttention({ requests }: NeedsAttentionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          يحتاج إلى متابعة
        </CardTitle>
      </CardHeader>
      <CardContent>
        {requests.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            لا توجد طلبات تحتاج إلى متابعة
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <Link
                key={request._id}
                href={`/requests/${request._id}`}
                className="block rounded-lg border p-4 hover:bg-accent transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{request.requestNumber}</span>
                  <Badge className={PRIORITY_COLORS[request.priority]}>
                    {PRIORITY_LABELS[request.priority]}
                  </Badge>
                </div>
                <div className="text-sm font-medium mb-2">{request.title}</div>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <Badge className={REQUEST_STATUS_COLORS[request.status]}>
                    {REQUEST_STATUS_LABELS[request.status]}
                  </Badge>
                  {request.dueDate && (
                    <span className={isOverdue(request.dueDate) ? 'text-red-600' : ''}>
                      {formatDate(request.dueDate)}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}