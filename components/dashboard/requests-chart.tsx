'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { REQUEST_STATUS_LABELS } from '@/lib/constants/request-status';
import { PRIORITY_LABELS } from '@/lib/constants/priorities';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#a4de6c'];

interface RequestsChartProps {
  requestsByStatus: Array<{ status: string; count: number }>;
  requestsByPriority: Array<{ priority: string; count: number }>;
}

export function RequestsChart({ requestsByStatus, requestsByPriority }: RequestsChartProps) {
  const statusData = requestsByStatus.map((item) => ({
    name: REQUEST_STATUS_LABELS[item.status as keyof typeof REQUEST_STATUS_LABELS] || item.status,
    value: item.count,
  }));

  const priorityData = requestsByPriority.map((item) => ({
    name: PRIORITY_LABELS[item.priority as keyof typeof PRIORITY_LABELS] || item.priority,
    value: item.count,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>الطلبات حسب الحالة</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>الطلبات حسب الأولوية</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={priorityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}