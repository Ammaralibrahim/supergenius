import { Priority } from '@/lib/constants/priorities';

export interface PurchaseRequest {
  id: string;
  requestNumber: string;
  sparePart: string;
  quantity: number;
  relatedRequest?: string;
  createdBy: string;
  status: 'new' | 'under_review' | 'approved' | 'rejected' | 'ordered' | 'received' | 'closed';
  priority: Priority;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePurchaseRequestRequest {
  sparePart: string;
  quantity: number;
  relatedRequest?: string;
  priority: Priority;
  notes?: string;
}

export interface UpdatePurchaseRequestRequest {
  status?: 'new' | 'under_review' | 'approved' | 'rejected' | 'ordered' | 'received' | 'closed';
  priority?: Priority;
  notes?: string;
}