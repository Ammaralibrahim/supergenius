import { NextRequest } from 'next/server';
import { apiSuccess, apiError, handleError } from '@/lib/utils/api-response';
import { getSessionFromRequest } from '@/lib/auth/auth';
import { ReportService } from '@/services/report.service';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';
import { connectToDatabase } from '@/lib/db/mongoose';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await getSessionFromRequest(request);

    if (!session) {
      return apiError('غير مصرح', 401, 'UNAUTHORIZED');
    }

    requirePermission(session, PERMISSIONS.REPORTS_READ);

    const searchParams = request.nextUrl.searchParams;
    const filters = {
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      department: searchParams.get('department') || undefined,
      status: searchParams.get('status') || undefined,
      priority: searchParams.get('priority') || undefined,
    };

    const [
      requestsByDepartment,
      requestsByStatus,
      requestsByPriority,
      overdueRequests,
      delayReasons,
      averageCompletionTime,
      summary,
    ] = await Promise.all([
      ReportService.getRequestsByDepartment(filters),
      ReportService.getRequestsByStatus(filters),
      ReportService.getRequestsByPriority(filters),
      ReportService.getOverdueRequests(filters),
      ReportService.getDelayReasons(filters),
      ReportService.getAverageCompletionTime(filters),
      ReportService.getSummary(filters),
    ]);

    return apiSuccess({
      requestsByDepartment,
      requestsByStatus,
      requestsByPriority,
      overdueRequests,
      delayReasons,
      averageCompletionTime,
      summary,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'FORBIDDEN') {
      return apiError('ليس لديك صلاحية للوصول', 403, 'FORBIDDEN');
    }
    return handleError(error);
  }
}