export interface ReportFilters {
  dateFrom?: string;
  dateTo?: string;
  department?: string;
  status?: string;
  priority?: string;
}

export interface RequestsByDepartment {
  department: string;
  count: number;
}

export interface RequestsByStatus {
  status: string;
  count: number;
}

export interface RequestsByPriority {
  priority: string;
  count: number;
}

export interface ReportSummary {
  totalRequests: number;
  openRequests: number;
  completedRequests: number;
  overdueRequests: number;
  criticalRequests: number;
}

export interface AverageCompletionTime {
  averageDays: number;
  totalCompleted: number;
}