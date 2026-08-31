import { Request } from '@/models/Request';
import { Department } from '@/models/Department';
import { SparePart } from '@/models/SparePart';
import { connectToDatabase } from '@/lib/db/mongoose';
import { REQUEST_STATUS } from '@/lib/constants/request-status';
import { PRIORITIES } from '@/lib/constants/priorities';
import { DELAY_REASONS } from '@/lib/constants/delay-reasons';

export interface ReportFilters {
  dateFrom?: string;
  dateTo?: string;
  department?: string;
  status?: string;
  priority?: string;
}

export class ReportService {
  static async getRequestsByDepartment(filters: ReportFilters = {}) {
    await connectToDatabase();

    const query = this.buildQuery(filters);

    return Request.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'department',
        },
      },
      { $unwind: '$department' },
      {
        $project: {
          _id: 0,
          department: '$department.name',
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);
  }

  static async getRequestsByStatus(filters: ReportFilters = {}) {
    await connectToDatabase();

    const query = this.buildQuery(filters);

    return Request.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: '$_id',
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);
  }

  static async getRequestsByPriority(filters: ReportFilters = {}) {
    await connectToDatabase();

    const query = this.buildQuery(filters);

    return Request.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          priority: '$_id',
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);
  }

  static async getOverdueRequests(filters: ReportFilters = {}) {
    await connectToDatabase();

    const query = this.buildQuery(filters);
    query.dueDate = { $lt: new Date() };
    query.status = {
      $nin: [REQUEST_STATUS.COMPLETED, REQUEST_STATUS.CLOSED, REQUEST_STATUS.REJECTED],
    };

    return Request.find(query)
      .populate('department', 'name')
      .populate('assignedTo', 'name')
      .select('requestNumber title priority status dueDate department assignedTo')
      .sort({ dueDate: 1 });
  }

  static async getDelayReasons(filters: ReportFilters = {}) {
    await connectToDatabase();

    const query = this.buildQuery(filters);
    query.delayReason = { $exists: true, $ne: null };

    return Request.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$delayReason',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          reason: '$_id',
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);
  }

  static async getAverageCompletionTime(filters: ReportFilters = {}) {
    await connectToDatabase();

    const query = this.buildQuery(filters);
    query.completedAt = { $exists: true };

    const result = await Request.aggregate([
      { $match: query },
      {
        $project: {
          completionTime: {
            $divide: [
              { $subtract: ['$completedAt', '$createdAt'] },
              1000 * 60 * 60 * 24, // Convert to days
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          averageDays: { $avg: '$completionTime' },
          totalCompleted: { $sum: 1 },
        },
      },
    ]);

    return result[0] || { averageDays: 0, totalCompleted: 0 };
  }

  static async getSummary(filters: ReportFilters = {}) {
    await connectToDatabase();

    const query = this.buildQuery(filters);

    const [
      totalRequests,
      openRequests,
      completedRequests,
      overdueRequests,
      criticalRequests,
    ] = await Promise.all([
      Request.countDocuments(query),
      Request.countDocuments({
        ...query,
        status: {
          $nin: [REQUEST_STATUS.COMPLETED, REQUEST_STATUS.CLOSED, REQUEST_STATUS.REJECTED],
        },
      }),
      Request.countDocuments({
        ...query,
        status: { $in: [REQUEST_STATUS.COMPLETED, REQUEST_STATUS.CLOSED] },
      }),
      Request.countDocuments({
        ...query,
        dueDate: { $lt: new Date() },
        status: {
          $nin: [REQUEST_STATUS.COMPLETED, REQUEST_STATUS.CLOSED, REQUEST_STATUS.REJECTED],
        },
      }),
      Request.countDocuments({
        ...query,
        priority: PRIORITIES.CRITICAL,
        status: {
          $nin: [REQUEST_STATUS.COMPLETED, REQUEST_STATUS.CLOSED, REQUEST_STATUS.REJECTED],
        },
      }),
    ]);

    return {
      totalRequests,
      openRequests,
      completedRequests,
      overdueRequests,
      criticalRequests,
    };
  }

  private static buildQuery(filters: ReportFilters) {
    const query: any = {};

    if (filters.dateFrom || filters.dateTo) {
      query.createdAt = {};
      if (filters.dateFrom) {
        query.createdAt.$gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        query.createdAt.$lte = new Date(filters.dateTo);
      }
    }

    if (filters.department) {
      query.department = filters.department;
    }

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.priority) {
      query.priority = filters.priority;
    }

    return query;
  }
}