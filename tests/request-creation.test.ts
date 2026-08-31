import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RequestService } from '@/services/request.service';
import { Request } from '@/models/Request';
import { ActivityLog } from '@/models/ActivityLog';
import { User } from '@/models/User';
import { generateRequestNumber } from '@/lib/utils/request-number';
import mongoose from 'mongoose';

vi.mock('@/lib/db/mongoose', () => ({
  connectToDatabase: vi.fn().mockResolvedValue(true),
}));

vi.mock('@/lib/utils/request-number', () => ({
  generateRequestNumber: vi.fn().mockResolvedValue('REQ-2024-000001'),
}));

vi.mock('@/models/Request', () => ({
  Request: {
    create: vi.fn(),
    findById: vi.fn(),
    find: vi.fn(),
    countDocuments: vi.fn(),
  },
}));

vi.mock('@/models/ActivityLog', () => ({
  ActivityLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('@/models/User', () => ({
  User: {
    find: vi.fn().mockResolvedValue([]),
  },
}));

describe('RequestService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createRequest', () => {
    it('should create request with correct data', async () => {
      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Test User',
        role: 'employee',
      };

      const mockRequest = {
        _id: new mongoose.Types.ObjectId(),
        requestNumber: 'REQ-2024-000001',
        title: 'Test Request',
        description: 'Test Description',
        department: new mongoose.Types.ObjectId(),
        priority: 'medium',
        status: 'new',
        createdBy: mockUser._id,
        progress: 0,
      };

      (Request.create as any).mockResolvedValue(mockRequest);

      const input = {
        title: 'Test Request',
        description: 'Test Description',
        department: new mongoose.Types.ObjectId().toString(),
        priority: 'medium' as const,
      };

      const result = await RequestService.createRequest(input, mockUser as any);

      expect(result).toBeDefined();
      expect(result.requestNumber).toBe('REQ-2024-000001');
      expect(generateRequestNumber).toHaveBeenCalled();
      expect(Request.create).toHaveBeenCalledWith(
        expect.objectContaining({
          requestNumber: 'REQ-2024-000001',
          title: 'Test Request',
          description: 'Test Description',
          status: 'new',
          createdBy: mockUser._id,
        })
      );
      expect(ActivityLog.create).toHaveBeenCalled();
    });
  });

  describe('updateRequest', () => {
    it('should update request status', async () => {
      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Test User',
        role: 'facility_manager',
        department: undefined,
      };

      const mockRequest = {
        _id: new mongoose.Types.ObjectId(),
        requestNumber: 'REQ-2024-000001',
        title: 'Test Request',
        description: 'Test Description',
        department: new mongoose.Types.ObjectId(),
        priority: 'medium',
        status: 'new',
        createdBy: new mongoose.Types.ObjectId(),
        progress: 0,
        save: vi.fn().mockResolvedValue(true),
      };

      (Request.findById as any).mockResolvedValue(mockRequest);

      const result = await RequestService.updateRequest(
        mockRequest._id.toString(),
        { status: 'in_progress' },
        mockUser as any
      );

      expect(result.status).toBe('in_progress');
      expect(mockRequest.save).toHaveBeenCalled();
    });
  });
});