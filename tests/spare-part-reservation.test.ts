import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InventoryService } from '@/services/inventory.service';
import { SparePart } from '@/models/SparePart';
import { RequestPart } from '@/models/RequestPart';
import { Request } from '@/models/Request';
import mongoose from 'mongoose';

vi.mock('@/lib/db/mongoose', () => ({
  connectToDatabase: vi.fn().mockResolvedValue(true),
}));

vi.mock('@/models/SparePart', () => ({
  SparePart: {
    findById: vi.fn(),
  },
}));

vi.mock('@/models/RequestPart', () => ({
  RequestPart: {
    create: vi.fn(),
    findById: vi.fn(),
  },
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

vi.mock('@/models/AuditLog', () => ({
  AuditLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

describe('Spare Part Reservation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should reserve spare part when stock is available', async () => {
    const mockSession = {
      startTransaction: vi.fn(),
      commitTransaction: vi.fn(),
      abortTransaction: vi.fn(),
      endSession: vi.fn(),
    };

    vi.spyOn(mongoose, 'startSession').mockResolvedValue(mockSession as any);

    const mockSparePart = {
      _id: new mongoose.Types.ObjectId(),
      quantity: 10,
      reservedQuantity: 0,
      minimumStock: 2,
      unit: 'قطعة',
      name: 'Bearing 6208',
      save: vi.fn().mockResolvedValue(true),
    };

    const mockRequest = {
      _id: new mongoose.Types.ObjectId(),
      requestNumber: 'REQ-2024-000001',
      status: 'new',
      save: vi.fn().mockResolvedValue(true),
    };

    (SparePart.findById as any).mockImplementation(() => ({
      session: vi.fn().mockResolvedValue(mockSparePart),
    }));

    (Request.findById as any).mockImplementation(() => ({
      session: vi.fn().mockResolvedValue(mockRequest),
    }));

    (RequestPart.create as any).mockResolvedValue([
      {
        _id: new mongoose.Types.ObjectId(),
        request: mockRequest._id,
        sparePart: mockSparePart._id,
        quantity: 2,
        reservedQuantity: 2,
        status: 'reserved',
      },
    ]);

    const result = await InventoryService.reserveSparePart(
      {
        sparePartId: mockSparePart._id.toString(),
        requestId: mockRequest._id.toString(),
        quantity: 2,
      },
      { _id: new mongoose.Types.ObjectId() } as any
    );

    expect(result).toBeDefined();
    expect(result.status).toBe('reserved');
    expect(mockSession.commitTransaction).toHaveBeenCalled();
  });

  it('should reject reservation when stock is insufficient', async () => {
    const mockSession = {
      startTransaction: vi.fn(),
      commitTransaction: vi.fn(),
      abortTransaction: vi.fn(),
      endSession: vi.fn(),
    };

    vi.spyOn(mongoose, 'startSession').mockResolvedValue(mockSession as any);

    const mockSparePart = {
      _id: new mongoose.Types.ObjectId(),
      quantity: 1,
      reservedQuantity: 0,
      minimumStock: 0,
      unit: 'قطعة',
      name: 'Bearing 6208',
    };

    const mockRequest = {
      _id: new mongoose.Types.ObjectId(),
      requestNumber: 'REQ-2024-000001',
      status: 'new',
    };

    (SparePart.findById as any).mockImplementation(() => ({
      session: vi.fn().mockResolvedValue(mockSparePart),
    }));

    (Request.findById as any).mockImplementation(() => ({
      session: vi.fn().mockResolvedValue(mockRequest),
    }));

    await expect(
      InventoryService.reserveSparePart(
        {
          sparePartId: mockSparePart._id.toString(),
          requestId: mockRequest._id.toString(),
          quantity: 5,
        },
        { _id: new mongoose.Types.ObjectId() } as any
      )
    ).rejects.toThrow('الكمية المطلوبة غير متوفرة');

    expect(mockSession.abortTransaction).toHaveBeenCalled();
  });
});