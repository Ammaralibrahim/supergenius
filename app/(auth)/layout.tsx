import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'تسجيل الدخول - نظام إدارة الطلبات',
  description: 'تسجيل الدخول إلى نظام إدارة الطلبات الداخلية',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      {children}
    </div>
  );
}