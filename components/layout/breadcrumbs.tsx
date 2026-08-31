'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';

const routeLabels: Record<string, string> = {
  dashboard: 'لوحة التحكم',
  requests: 'الطلبات',
  'my-requests': 'طلباتي',
  'my-tasks': 'مهامي',
  departments: 'الأقسام',
  users: 'المستخدمون',
  equipment: 'المعدات',
  'spare-parts': 'قطع الغيار',
  'purchase-requests': 'طلبات الشراء',
  reports: 'التقارير',
  notifications: 'الإشعارات',
  'audit-logs': 'سجل التدقيق',
  profile: 'الملف الشخصي',
  settings: 'الإعدادات',
  new: 'جديد',
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav className="flex items-center space-x-2 space-x-reverse text-sm text-muted-foreground">
      <Link href="/dashboard" className="hover:text-foreground">
        الرئيسية
      </Link>
      {segments.map((segment, index) => {
        const href = '/' + segments.slice(0, index + 1).join('/');
        const isLast = index === segments.length - 1;
        const label = routeLabels[segment] || segment;

        return (
          <div key={href} className="flex items-center space-x-2 space-x-reverse">
            <ChevronLeft className="h-4 w-4" />
            {isLast ? (
              <span className="font-medium text-foreground">{label}</span>
            ) : (
              <Link href={href} className="hover:text-foreground">
                {label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}