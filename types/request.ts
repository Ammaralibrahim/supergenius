import { RequestStatus } from '@/lib/constants/request-status';
import { Priority } from '@/lib/constants/priorities';
import { DelayReason } from '@/lib/constants/delay-reasons';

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

export interface CreateRequestRequest {
  title: string;
  description: string;
  department: string;
  equipment?: string;
  priority: Priority;
  dueDate?: Date;
}

export interface UpdateRequestRequest {
  title?: string;
  description?: string;
  department?: string;
  equipment?: string;
  priority?: Priority;
  status?: RequestStatus;
  assignedTo?: string;
  dueDate?: Date;
  delayReason?: DelayReason;
  delayReasonDescription?: string;
  progress?: number;
}

export interface Comment {
  id: string;
  request: string;
  user: string;
  content: string;
  createdAt: Date;
}