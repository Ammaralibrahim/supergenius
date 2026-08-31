'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { REQUEST_STATUS, REQUEST_STATUS_LABELS, REQUEST_STATUS_COLORS } from '@/lib/constants/request-status';
import { PRIORITY_LABELS, PRIORITY_COLORS } from '@/lib/constants/priorities';
import { DELAY_REASONS, DELAY_REASON_LABELS } from '@/lib/constants/delay-reasons';
import { formatDateTime, isOverdue } from '@/lib/utils/date';
import { ActivityTimeline } from './activity-timeline';
import { Comments } from './comments';
import axios from 'axios';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface RequestDetailsProps {
  requestId: string;
}

export function RequestDetails({ requestId }: RequestDetailsProps) {
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [progress, setProgress] = useState(0);
  const [delayReason, setDelayReason] = useState('');
  const [delayReasonDescription, setDelayReasonDescription] = useState('');

  useEffect(() => {
    fetchRequest();
  }, [requestId]);

  const fetchRequest = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/requests/${requestId}`);
      const data = response.data.data.request;
      setRequest(data);
      setStatus(data.status);
      setPriority(data.priority);
      setProgress(data.progress);
      setDelayReason(data.delayReason || '');
      setDelayReasonDescription(data.delayReasonDescription || '');
    } catch (error) {
      console.error('Failed to fetch request:', error);
      toast.error('فشل في تحميل الطلب');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      const updateData: any = {};
      if (status !== request.status) updateData.status = status;
      if (priority !== request.priority) updateData.priority = priority;
      if (progress !== request.progress) updateData.progress = progress;
      if (delayReason !== request.delayReason) {
        updateData.delayReason = delayReason;
        updateData.delayReasonDescription = delayReasonDescription;
      }

      if (Object.keys(updateData).length === 0) {
        toast.info('لا توجد تغييرات');
        return;
      }

      await axios.put(`/api/requests/${requestId}`, updateData);
      toast.success('تم تحديث الطلب بنجاح');
      fetchRequest();
    } catch (error: any) {
      const message = error.response?.data?.error || 'حدث خطأ أثناء تحديث الطلب';
      toast.error(message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        الطلب غير موجود
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-2xl">{request.requestNumber}</CardTitle>
              <h2 className="text-xl font-semibold mt-2">{request.title}</h2>
            </div>
            <div className="flex gap-2">
              <Badge className={REQUEST_STATUS_COLORS[request.status]}>
                {REQUEST_STATUS_LABELS[request.status]}
              </Badge>
              <Badge className={PRIORITY_COLORS[request.priority]}>
                {PRIORITY_LABELS[request.priority]}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="text-sm text-muted-foreground">القسم</label>
              <p className="font-medium">{request.department?.name || '-'}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">المنشئ</label>
              <p className="font-medium">{request.createdBy?.name || '-'}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">المسؤول</label>
              <p className="font-medium">{request.assignedTo?.name || '-'}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">تاريخ الإنشاء</label>
              <p className="font-medium">{formatDateTime(request.createdAt)}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">الموعد النهائي</label>
              <p className={`font-medium ${isOverdue(request.dueDate) ? 'text-red-600' : ''}`}>
                {request.dueDate ? formatDateTime(request.dueDate) : '-'}
              </p>
            </div>
            {request.equipment && (
              <div>
                <label className="text-sm text-muted-foreground">المعدة</label>
                <p className="font-medium">{request.equipment.name}</p>
              </div>
            )}
          </div>

          <div>
            <label className="text-sm text-muted-foreground">الوصف</label>
            <p className="mt-2 whitespace-pre-wrap">{request.description}</p>
          </div>

          {request.delayReason && (
            <div>
              <label className="text-sm text-muted-foreground">سبب التأخير</label>
              <p className="font-medium">
                {DELAY_REASON_LABELS[request.delayReason]}
                {request.delayReasonDescription && ` - ${request.delayReasonDescription}`}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>تحديث الطلب</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-2">الحالة</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(REQUEST_STATUS).map((s) => (
                    <SelectItem key={s} value={s}>
                      {REQUEST_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">الأولوية</label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(PRIORITY_LABELS).map((label, index) => (
                    <SelectItem key={Object.values(PRIORITY_LABELS)[index]} value={Object.keys(PRIORITY_LABELS)[index]}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">نسبة الإنجاز: {progress}%</label>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(parseInt(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">سبب التأخير</label>
              <Select value={delayReason} onValueChange={setDelayReason}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر سبب التأخير" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">بدون</SelectItem>
                  {Object.values(DELAY_REASONS).map((reason) => (
                    <SelectItem key={reason} value={reason}>
                      {DELAY_REASON_LABELS[reason]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {delayReason === DELAY_REASONS.OTHER && (
            <div>
              <label className="block text-sm font-medium mb-2">وصف سبب التأخير</label>
              <Textarea
                value={delayReasonDescription}
                onChange={(e) => setDelayReasonDescription(e.target.value)}
                placeholder="أدخل وصفاً لسبب التأخير"
              />
            </div>
          )}

          <Button onClick={handleUpdate} disabled={updating}>
            {updating && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
            حفظ التغييرات
          </Button>
        </CardContent>
      </Card>

      <Comments requestId={requestId} />
      <ActivityTimeline requestId={requestId} />
    </div>
  );
}