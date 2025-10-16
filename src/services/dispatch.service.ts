// Dispatch API Service - Handles all dispatch-related API calls
import { BaseApiService } from './base.service';
import { PaginatedResponse } from './types';
import { API_ROUTES } from '@/constants/api-routes';

export interface DispatchItem {
  id: string;
  dispatch_id: string;
  lot_id: string;
  quantity: number;
  unit_of_measure: string;
  available_at_selection: number;
  inventory_lots?: {
    lot_code: string;
    product_name: string;
    strain: string;
    coa_approved: boolean;
  };
}

export interface Dispatch {
  id: string;
  dispatch_number: string;
  client_id: string;
  origin_facility: string;
  carrier: string | null;
  driver_name: string | null;
  vehicle_info: string | null;
  license_plate: string | null;
  notes?: string | null;
  status: 'created' | 'confirmed' | 'delivered';
  created_by: string;
  created_at: string;
  confirmed_at?: string | null;
  delivered_at?: string | null;
  updated_at: string;
  clients?: {
    name: string;
    company: string;
    license_number: string;
    status: string;
  };
  dispatch_items?: DispatchItem[];
}

export interface DispatchFilters {
  status?: 'created' | 'confirmed' | 'delivered';
  client_id?: string;
  carrier?: string;
  page?: number;
  limit?: number;
}

export interface CreateDispatchData {
  client_id: string;
  origin_facility: string;
  carrier: string;
  driver_name: string;
  vehicle_info: string;
  license_plate: string;
  notes?: string;
  items: {
    lot_id: string;
    quantity: number;
    available_at_selection: number;
  }[];
}

export class DispatchService extends BaseApiService {
  // Get all dispatches
  async getDispatches(filters?: DispatchFilters): Promise<PaginatedResponse<Dispatch>> {
    // The API returns dispatches directly as an array
    const response = await this.get<Dispatch[]>(API_ROUTES.DISPATCH.LIST, filters);
    
    // Convert direct array response to paginated format
    return {
      data: response.data,
      total: response.data.length,
      page: 1,
      limit: response.data.length,
      totalPages: 1
    };
  }

  // Get dispatch by ID
  async getDispatchById(dispatchId: string): Promise<Dispatch> {
    const response = await this.get<Dispatch>(API_ROUTES.DISPATCH.DETAILS(dispatchId));
    return response.data;
  }

  // Create dispatch
  async createDispatch(dispatchData: CreateDispatchData): Promise<Dispatch> {
    const response = await this.post<Dispatch>(API_ROUTES.DISPATCH.CREATE, dispatchData);
    return response.data;
  }

  // Update dispatch
  async updateDispatch(dispatchId: string, dispatchData: Partial<Dispatch>): Promise<Dispatch> {
    const response = await this.patch<Dispatch>(API_ROUTES.DISPATCH.UPDATE(dispatchId), dispatchData);
    return response.data;
  }

  // Confirm dispatch
  async confirmDispatch(dispatchId: string): Promise<void> {
    await this.patch<void>(API_ROUTES.DISPATCH.CONFIRM(dispatchId));
  }

  // Mark dispatch as delivered
  async deliverDispatch(dispatchId: string): Promise<void> {
    await this.patch<void>(API_ROUTES.DISPATCH.DELIVER(dispatchId));
  }

  // Delete dispatch
  async deleteDispatch(dispatchId: string): Promise<void> {
    await this.delete<void>(API_ROUTES.DISPATCH.DELETE(dispatchId));
  }
}
