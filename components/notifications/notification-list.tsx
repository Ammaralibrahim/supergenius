'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/utils/date';
import axios from 'axios';
import { toast } from 'sonner';
import { Loader2, Check, Trash2 } from 'lucide-react';

export function NotificationList() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const perPage = 20;

  useEffect(() => {
    fetchNotifications();
  }, [page]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/notifications?page=${page}&perPage=${perPage}`);
      setNotifications(response.data.data.notifications);
      setTotal(response.data.data.total);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await axios.patch(`/api/notifications/${id}`);
      fetchNotifications();
    } catch (error) {
      toast.error('فشل في تحديد الإشعار كمقروء');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/api/notifications/${id}`);
      toast.success('تم حذف الإشعار بنجاح');
      fetchNotifications();
    } catch (error) {
      toast.error('فشل في حذف الإشعار');
    }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <Card>
      <CardHeader>
        <CardTitle>الإشعارات</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            لا توجد إشعارات
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`flex items-start justify-between rounded-lg border p-4 ${
                  !notification.isRead ? 'bg-muted/50' : ''
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {!notification.isRead && (
                      <span className="h-2 w-2 rounded-full bg-blue-600" />
                    )}
                    <span className="font-medium">{notification.title}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {notification.message}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(notification.createdAt)}
                    </span>
                    {notification.relatedRequest && (
                      <Link
                        href={`/requests/${notification.relatedRequest._id}`}
                        className="text-xs text-primary hover:underline"
                      >
                        عرض الطلب
                      </Link>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {!notification.isRead && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleMarkAsRead(notification._id)}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(notification._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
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
    </Card>
  );
}