import { Role } from '@/lib/constants/roles';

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

export interface CreateUserRequest {
  name: string;
  email: string;
  username: string;
  password: string;
  role: Role;
  department?: string;
  position?: string;
  phone?: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  username?: string;
  role?: Role;
  department?: string;
  position?: string;
  phone?: string;
  isActive?: boolean;
}