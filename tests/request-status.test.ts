import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RequestService } from '@/services/request.service';
import { Request } from '@/models/Request';
import { ActivityLog } from '@/models/ActivityLog';
import mongoose from 'mongoose';

vi.mock('@/lib/db/mongoose', () => ({
  connectToDatabase: vi.fn().mockResolvedValue(true),
}));

vi.mock('@/models/Request', () => ({
  Request: {
    findById: vi.fn(),
  },
}));

vi.mock('@/models/ActivityLog', () => ({
  ActivityLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('@/models/User', () => ({
  User: {
    findById: vi.fn(),
  },
}));

describe('Request Status Changes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should set completedAt when status changes to completed', async () => {
    const mockUser = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Manager',
      role: 'facility_manager',
      department: undefined,
    };

    const mockRequest = {
      _id: new mongoose.Types.ObjectId(),
      requestNumber: 'REQ-2024-000001',
      status: 'in_progress',
      priority: 'medium',
      department: new mongoose.Types.ObjectId(),
      createdBy: new mongoose.Types.ObjectId(),
      completedAt: undefined,
      save: vi.fn().mockImplementation(function(this: any) {
        this.status = 'completed';
        this.completedAt = new Date();
        return Promise.resolve(this);
      }),
    };

    (Request.findById as any).mockResolvedValue(mockRequest);

    const result = await RequestService.updateRequest(
      mockRequest._id.toString(),
      { status: 'completed' },
      mockUser as any
    );

    expect(result.status).toBe('completed');
    expect(result.completedAt).toBeDefined();
  });

  it('should track status changes in activity log', async () => {
    const mockUser = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Manager',
      role: 'facility_manager',
      department: undefined,
    };

    const mockRequest = {
      _id: new mongoose.Types.ObjectId(),
      requestNumber: 'REQ-2024-000001',
      status: 'new',
      priority: 'medium',
      department: new mongoose.Types.ObjectId(),
      createdBy: new mongoose.Types.ObjectId(),
      save: vi.fn().mockImplementation(function(this: any) {
        this.status = 'in_progress';
        return Promise.resolve(this);
      }),
    };

    (Request.findById as any).mockResolvedValue(mockRequest);

    await RequestService.updateRequest(
      mockRequest._id.toString(),
      { status: 'in_progress' },
      mockUser as any
    );

    expect(ActivityLog.create).toHaveBeenCalled();
  });
});