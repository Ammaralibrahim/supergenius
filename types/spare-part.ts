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
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSparePartRequest {
  partNumber: string;
  name: string;
  category: string;
  quantity: number;
  minimumStock: number;
  location?: string;
  unit: string;
  description?: string;
}

export interface UpdateSparePartRequest {
  partNumber?: string;
  name?: string;
  category?: string;
  quantity?: number;
  minimumStock?: number;
  location?: string;
  unit?: string;
  description?: string;
  isActive?: boolean;
}

export interface ReserveSparePartRequest {
  sparePartId: string;
  requestId: string;
  quantity: number;
}