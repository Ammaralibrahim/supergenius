import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // السماح للمسارات العامة
  if (
    pathname === '/login' ||
    pathname.startsWith('/api/auth/login') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.startsWith('/public')
  ) {
    return NextResponse.next();
  }

  // التحقق من الجلسة
  const session = request.cookies.get('session')?.value;

  if (!session) {
    // إذا كان طلب API
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { success: false, error: 'غير مصرح', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }
    // إذا كان طلب صفحة
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};