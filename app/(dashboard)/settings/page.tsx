'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/use-auth-store';

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>إعدادات النظام</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">معلومات النظام</h3>
            <p className="text-sm text-muted-foreground">
              نظام إدارة الطلبات الداخلية - الإصدار 1.0.0
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">المستخدم الحالي</h3>
            <p className="text-sm text-muted-foreground">
              {user?.name} - {user?.role}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}