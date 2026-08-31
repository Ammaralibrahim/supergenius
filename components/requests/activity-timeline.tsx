'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime } from '@/lib/utils/date';
import axios from 'axios';
import { Loader2, History } from 'lucide-react';

interface ActivityTimelineProps {
  requestId: string;
}

export function ActivityTimeline({ requestId }: ActivityTimelineProps) {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, [requestId]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/requests/${requestId}/activity`);
      setActivities(response.data.data.activity);
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5" />
          سجل النشاط
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-4 text-muted-foreground">
            لا يوجد نشاط
          </div>
        ) : (
          <div className="relative space-y-6">
            <div className="absolute right-4 top-0 bottom-0 w-px bg-border" />
            {activities.map((activity) => (
              <div key={activity._id} className="relative flex gap-4 pr-10">
                <div className="absolute right-0 top-2 h-2 w-2 rounded-full bg-primary" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{activity.user?.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(activity.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {activity.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}