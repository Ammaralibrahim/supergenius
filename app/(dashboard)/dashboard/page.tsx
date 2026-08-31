'use client';

import { useState, useEffect } from 'react';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { NeedsAttention } from '@/components/dashboard/needs-attention';
import { RecentRequests } from '@/components/dashboard/recent-requests';
import { RequestsChart } from '@/components/dashboard/requests-chart';
import { Skeleton } from '@/components/ui/skeleton';
import axios from 'axios';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get('/api/dashboard');
      setData(response.data.data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        فشل في تحميل البيانات
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <StatsCards stats={data.stats} />
      
      <div className="grid gap-6 lg:grid-cols-2">
        <NeedsAttention requests={data.needsAttentionRequests} />
        <RecentRequests requests={data.recentRequests} />
      </div>

      <RequestsChart
        requestsByStatus={data.requestsByStatus}
        requestsByPriority={data.requestsByPriority}
      />

      {data.myTasks && data.myTasks.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">مهامي</h2>
          <RecentRequests requests={data.myTasks} />
        </div>
      )}
    </div>
  );
}