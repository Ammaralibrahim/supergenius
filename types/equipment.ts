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
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEquipmentRequest {
  name: string;
  identificationNumber: string;
  type: string;
  location?: string;
  department?: string;
  status?: 'operational' | 'maintenance' | 'broken' | 'inactive';
  description?: string;
}

export interface UpdateEquipmentRequest {
  name?: string;
  identificationNumber?: string;
  type?: string;
  location?: string;
  department?: string;
  status?: 'operational' | 'maintenance' | 'broken' | 'inactive';
  description?: string;
  isActive?: boolean;
}