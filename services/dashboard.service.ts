import { Request } from '@/models/Request';
import { Department } from '@/models/Department';
import { SparePart } from '@/models/SparePart';
import { User } from '@/models/User';
import { connectToDatabase } from '@/lib/db/mongoose';
import { REQUEST_STATUS } from '@/lib/constants/request-status';
import { PRIORITIES } from '@/lib/constants/priorities';
import { isOverdue } from '@/lib/utils/date';

export class DashboardService {
  static async getDashboardStats(currentUser: any) {
    await connectToDatabase();

    const query = this.buildUserQuery(currentUser);

    const [
      totalRequests,
      newRequests,
      inProgressRequests,
      overdueRequests,
      stoppedRequests,
      completedRequests,
      needsAttentionRequests,
      waitingPartsRequests,
      lowStockParts,
      totalUsers,
      totalDepartments,
    ] = await Promise.all([
      Request.countDocuments(query),
      Request.countDocuments({ ...query, status: REQUEST_STATUS.NEW }),
      Request.countDocuments({ ...query, status: REQUEST_STATUS.IN_PROGRESS }),
      Request.countDocuments({
        ...query,
        dueDate: { $lt: new Date() },
        status: {
          $nin: [REQUEST_STATUS.COMPLETED, REQUEST_STATUS.CLOSED, REQUEST_STATUS.REJECTED],
        },
      }),
      Request.countDocuments({ ...query, status: REQUEST_STATUS.STOPPED }),
      Request.countDocuments({
        ...query,
        status: { $in: [REQUEST_STATUS.COMPLETED, REQUEST_STATUS.CLOSED] },
      }),
      Request.countDocuments({
        ...query,
        $or: [
          { dueDate: { $lt: new Date() } },
          { priority: PRIORITIES.CRITICAL },
          { status: REQUEST_STATUS.STOPPED },
          { status: REQUEST_STATUS.WAITING_APPROVAL },
          { status: REQUEST_STATUS.WAITING_PART },
        ],
        status: {
          $nin: [REQUEST_STATUS.COMPLETED, REQUEST_STATUS.CLOSED, REQUEST_STATUS.REJECTED],
        },
      }),
      Request.countDocuments({ ...query, status: REQUEST_STATUS.WAITING_PART }),
      SparePart.countDocuments({
        isActive: true,
        $expr: { $lte: ['$quantity', '$minimumStock'] },
      }),
      User.countDocuments({ isActive: true }),
      Department.countDocuments({ isActive: true }),
    ]);

    return {
      totalRequests,
      newRequests,
      inProgressRequests,
      overdueRequests,
      stoppedRequests,
      completedRequests,
      needsAttentionRequests,
      waitingPartsRequests,
      lowStockParts,
      totalUsers,
      totalDepartments,
    };
  }

  static async getRequestsByStatus(currentUser: any) {
    await connectToDatabase();

    const query = this.buildUserQuery(currentUser);

    const result = await Request.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const statusMap: Record<string, number> = {};
    result.forEach((item: any) => {
      statusMap[item._id] = item.count;
    });

    return Object.values(REQUEST_STATUS).map((status) => ({
      status,
      count: statusMap[status] || 0,
    }));
  }

  static async getRequestsByPriority(currentUser: any) {
    await connectToDatabase();

    const query = this.buildUserQuery(currentUser);

    const result = await Request.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    const priorityMap: Record<string, number> = {};
    result.forEach((item: any) => {
      priorityMap[item._id] = item.count;
    });

    return Object.values(PRIORITIES).map((priority) => ({
      priority,
      count: priorityMap[priority] || 0,
    }));
  }

  static async getRequestsByDepartment(currentUser: any) {
    await connectToDatabase();

    const query = this.buildUserQuery(currentUser);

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

  static async getRecentRequests(currentUser: any, limit = 10) {
    await connectToDatabase();

    const query = this.buildUserQuery(currentUser);

    return Request.find(query)
      .populate('department', 'name code')
      .populate('createdBy', 'name username')
      .populate('assignedTo', 'name username')
      .sort({ createdAt: -1 })
      .limit(limit);
  }

  static async getNeedsAttentionRequests(currentUser: any) {
    await connectToDatabase();

    const query = this.buildUserQuery(currentUser);

    return Request.find({
      ...query,
      $or: [
        { dueDate: { $lt: new Date() } },
        { priority: PRIORITIES.CRITICAL },
        { status: REQUEST_STATUS.STOPPED },
        { status: REQUEST_STATUS.WAITING_APPROVAL },
        { status: REQUEST_STATUS.WAITING_PART },
      ],
      status: {
        $nin: [REQUEST_STATUS.COMPLETED, REQUEST_STATUS.CLOSED, REQUEST_STATUS.REJECTED],
      },
    })
      .populate('department', 'name code')
      .populate('createdBy', 'name username')
      .populate('assignedTo', 'name username')
      .sort({ priority: -1, dueDate: 1 })
      .limit(20);
  }

  static async getMyTasks(currentUser: any) {
    await connectToDatabase();

    return Request.find({
      assignedTo: currentUser._id,
      status: {
        $nin: [REQUEST_STATUS.COMPLETED, REQUEST_STATUS.CLOSED, REQUEST_STATUS.REJECTED],
      },
    })
      .populate('department', 'name code')
      .populate('createdBy', 'name username')
      .sort({ priority: -1, dueDate: 1 });
  }

  static async getMyRequests(currentUser: any) {
    await connectToDatabase();

    return Request.find({
      createdBy: currentUser._id,
    })
      .populate('department', 'name code')
      .populate('assignedTo', 'name username')
      .sort({ createdAt: -1 });
  }

  private static buildUserQuery(currentUser: any) {
    const query: any = {};

    if (currentUser.role === 'department_manager') {
      query.department = currentUser.department;
    } else if (currentUser.role === 'employee') {
      query.$or = [
        { createdBy: currentUser._id },
        { assignedTo: currentUser._id },
      ];
    }

    return query;
  }
}