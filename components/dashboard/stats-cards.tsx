'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  FileText,
  Clock,
  AlertTriangle,
  CheckCircle,
  PauseCircle,
  Package,
} from 'lucide-react';

interface StatsCardsProps {
  stats: {
    totalRequests: number;
    newRequests: number;
    inProgressRequests: number;
    overdueRequests: number;
    stoppedRequests: number;
    completedRequests: number;
    needsAttentionRequests: number;
    waitingPartsRequests: number;
    lowStockParts: number;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: 'إجمالي الطلبات',
      value: stats.totalRequests,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'طلبات جديدة',
      value: stats.newRequests,
      icon: Clock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'قيد التنفيذ',
      value: stats.inProgressRequests,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      title: 'متأخرة',
      value: stats.overdueRequests,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
    {
      title: 'متوقفة',
      value: stats.stoppedRequests,
      icon: PauseCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'مكتملة',
      value: stats.completedRequests,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'تحتاج متابعة',
      value: stats.needsAttentionRequests,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
    {
      title: 'بانتظار قطع غيار',
      value: stats.waitingPartsRequests,
      icon: Package,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'مخزون منخفض',
      value: stats.lowStockParts,
      icon: Package,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <div className={`p-2 rounded-lg ${card.bgColor}`}>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}