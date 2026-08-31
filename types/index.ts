import { Role } from '@/lib/constants/roles';
import { RequestStatus } from '@/lib/constants/request-status';
import { Priority } from '@/lib/constants/priorities';
import { DelayReason } from '@/lib/constants/delay-reasons';

export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  role: Role;
  department?: string;
  position?: string;
  phone?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  manager?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Request {
  id: string;
  requestNumber: string;
  title: string;
  description: string;
  department: string;
  equipment?: string;
  priority: Priority;
  status: RequestStatus;
  createdBy: string;
  assignedTo?: string;
  dueDate?: Date;
  delayReason?: DelayReason;
  delayReasonDescription?: string;
  progress: number;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface Equipment {
  id: string;
  name: string;
  identificationNumber: string;
  type: string;
  location?: string;
  department?: string;
  status: 'operational' | 'maintenance' | 'broken' | 'inactive';
  description?: string;
  isActive: boolean;
}

export interface SparePart {
  id: string;
  partNumber: string;
  name: string;
  category: string;
  quantity: number;
  minimumStock: number;
  location?: string;
  unit: string;
  description?: string;
  reservedQuantity: number;
  isActive: boolean;
}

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

export interface Notification {
  id: string;
  user: string;
  title: string;
  message: string;
  type: string;
  relatedRequest?: string;
  relatedPurchaseRequest?: string;
  isRead: boolean;
  createdAt: Date;
}

export interface ActivityLog {
  id: string;
  request: string;
  user: string;
  action: string;
  description: string;
  previousValue?: string;
  newValue?: string;
  createdAt: Date;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  entityType: string;
  entityId?: string;
  description: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  code?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  perPage: number;
}