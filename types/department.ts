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

export interface CreateDepartmentRequest {
  name: string;
  code: string;
  description?: string;
  manager?: string;
}

export interface UpdateDepartmentRequest {
  name?: string;
  code?: string;
  description?: string;
  manager?: string;
  isActive?: boolean;
}