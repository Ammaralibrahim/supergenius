'use client';

import { useRouter } from 'next/navigation';
import { RequestForm } from '@/components/requests/request-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function NewRequestPage() {
  const router = useRouter();

  return (
    <Card>
      <CardHeader>
        <CardTitle>إنشاء طلب جديد</CardTitle>
      </CardHeader>
      <CardContent>
        <RequestForm
          open={true}
          onClose={() => router.push('/requests')}
          onSuccess={() => router.push('/requests')}
        />
      </CardContent>
    </Card>
  );
}