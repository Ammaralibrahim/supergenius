'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  FileText,
  Users,
  Building2,
  Wrench,
  Package,
  ShoppingCart,
  BarChart3,
  Bell,
  ScrollText,
  UserCircle,
  Settings,
  ClipboardList,
  FolderKanban,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/use-auth-store';
import { hasPermission, PERMISSIONS } from '@/lib/permissions';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navigation = [
  {
    name: 'لوحة التحكم',
    href: '/dashboard',
    icon: LayoutDashboard,
    permission: PERMISSIONS.REQUESTS_READ,
  },
  {
    name: 'الطلبات',
    href: '/requests',
    icon: FileText,
    permission: PERMISSIONS.REQUESTS_READ,
  },
  {
    name: 'طلباتي',
    href: '/my-requests',
    icon: ClipboardList,
    permission: PERMISSIONS.REQUESTS_READ,
  },
  {
    name: 'مهامي',
    href: '/my-tasks',
    icon: FolderKanban,
    permission: PERMISSIONS.REQUESTS_READ,
  },
  {
    name: 'الأقسام',
    href: '/departments',
    icon: Building2,
    permission: PERMISSIONS.DEPARTMENTS_READ,
  },
  {
    name: 'المستخدمون',
    href: '/users',
    icon: Users,
    permission: PERMISSIONS.USERS_READ,
  },
  {
    name: 'المعدات',
    href: '/equipment',
    icon: Wrench,
    permission: PERMISSIONS.EQUIPMENT_READ,
  },
  {
    name: 'قطع الغيار',
    href: '/spare-parts',
    icon: Package,
    permission: PERMISSIONS.SPARE_PARTS_READ,
  },
  {
    name: 'طلبات الشراء',
    href: '/purchase-requests',
    icon: ShoppingCart,
    permission: PERMISSIONS.PURCHASE_REQUESTS_READ,
  },
  {
    name: 'التقارير',
    href: '/reports',
    icon: BarChart3,
    permission: PERMISSIONS.REPORTS_READ,
  },
  {
    name: 'الإشعارات',
    href: '/notifications',
    icon: Bell,
    permission: PERMISSIONS.NOTIFICATIONS_READ,
  },
  {
    name: 'سجل التدقيق',
    href: '/audit-logs',
    icon: ScrollText,
    permission: PERMISSIONS.AUDIT_LOGS_READ,
  },
  {
    name: 'الملف الشخصي',
    href: '/profile',
    icon: UserCircle,
  },
  {
    name: 'الإعدادات',
    href: '/settings',
    icon: Settings,
  },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const filteredNavigation = navigation.filter((item) => {
    if (!item.permission) return true;
    return hasPermission(
      user ? { ...user, role: user.role } : null,
      item.permission
    );
  });

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-64 flex-col bg-background border-l transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto',
          open ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b">
          <Link href="/dashboard" className="flex items-center space-x-2 space-x-reverse">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">ن</span>
            </div>
            <span className="font-bold text-lg">نظام الطلبات</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          <div className="space-y-1 px-2">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <item.icon className="ml-2 h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="border-t p-4">
          <div className="text-xs text-muted-foreground">
            الإصدار 1.0.0
          </div>
        </div>
      </aside>
    </>
  );
}