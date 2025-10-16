// Sales & CRM API Service - Handles client and dispatch management
import { BaseApiService } from './base.service';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  license_number?: string;
  client_type: 'retailer' | 'distributor' | 'dispensary' | 'other';
  status: 'prospect' | 'active' | 'inactive' | 'suspended';
  notes?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Dispatch {
  id: string;
  dispatch_number: string;
  client_id: string;
  origin_facility: string;
  carrier?: string;
  driver_name?: string;
  vehicle_info?: string;
  license_plate?: string;
  notes?: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'cancelled';
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface DispatchItem {
  id: string;
  dispatch_id: string;
  lot_id: string;
  quantity: number;
  unit_of_measure: string;
  available_at_selection: number;
}

export interface InventoryLot {
  id: string;
  lot_number: string;
  batch_id: string;
  strain_name: string;
  quantity: number;
  unit_of_measure: string;
  status: 'available' | 'reserved' | 'dispatched';
  created_at: string;
  updated_at: string;
}

export interface ClientFilters {
  search?: string;
  status?: string;
  client_type?: string;
  page?: number;
  limit?: number;
}

export interface DispatchFilters {
  search?: string;
  status?: string;
  client_id?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

export class SalesService extends BaseApiService {
  // Client Management
  async getClients(filters?: ClientFilters): Promise<PaginatedResponse<Client>> {
    const response = await this.getPaginated<Client>('/sales/clients', filters);
    return response.data;
  }

  async getClientById(clientId: string): Promise<Client> {
    const response = await this.get<Client>(`/sales/clients/${clientId}`);
    return response.data;
  }

  async createClient(clientData: Partial<Client>): Promise<Client> {
    const response = await this.post<Client>('/sales/clients', clientData);
    return response.data;
  }

  async updateClient(clientId: string, clientData: Partial<Client>): Promise<Client> {
    const response = await this.put<Client>(`/sales/clients/${clientId}`, clientData);
    return response.data;
  }

  async deleteClient(clientId: string): Promise<void> {
    await this.delete(`/sales/clients/${clientId}`);
  }

  async archiveClient(clientId: string): Promise<Client> {
    const response = await this.post<Client>(`/sales/clients/${clientId}/archive`);
    return response.data;
  }

  // Dispatch Management
  async getDispatches(filters?: DispatchFilters): Promise<PaginatedResponse<Dispatch>> {
    const response = await this.getPaginated<Dispatch>('/sales/dispatches', filters);
    return response.data;
  }

  async getDispatchById(dispatchId: string): Promise<Dispatch> {
    const response = await this.get<Dispatch>(`/sales/dispatches/${dispatchId}`);
    return response.data;
  }

  async createDispatch(dispatchData: Partial<Dispatch>): Promise<Dispatch> {
    const response = await this.post<Dispatch>('/sales/dispatches', dispatchData);
    return response.data;
  }

  async updateDispatch(dispatchId: string, dispatchData: Partial<Dispatch>): Promise<Dispatch> {
    const response = await this.put<Dispatch>(`/sales/dispatches/${dispatchId}`, dispatchData);
    return response.data;
  }

  async deleteDispatch(dispatchId: string): Promise<void> {
    await this.delete(`/sales/dispatches/${dispatchId}`);
  }

  // Dispatch Items
  async getDispatchItems(dispatchId: string): Promise<DispatchItem[]> {
    const response = await this.get<DispatchItem[]>(`/sales/dispatches/${dispatchId}/items`);
    return response.data;
  }

  async addDispatchItem(dispatchId: string, itemData: Partial<DispatchItem>): Promise<DispatchItem> {
    const response = await this.post<DispatchItem>(`/sales/dispatches/${dispatchId}/items`, itemData);
    return response.data;
  }

  async updateDispatchItem(itemId: string, itemData: Partial<DispatchItem>): Promise<DispatchItem> {
    const response = await this.put<DispatchItem>(`/sales/dispatch-items/${itemId}`, itemData);
    return response.data;
  }

  async removeDispatchItem(itemId: string): Promise<void> {
    await this.delete(`/sales/dispatch-items/${itemId}`);
  }

  // Inventory Management
  async getInventoryLots(filters?: {
    lot_number?: string;
    strain_name?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<InventoryLot>> {
    const response = await this.getPaginated<InventoryLot>('/sales/inventory/lots', filters);
    return response.data;
  }

  async getAvailableInventory(): Promise<InventoryLot[]> {
    const response = await this.get<InventoryLot[]>('/sales/inventory/available');
    return response.data;
  }

  async getInventoryLotById(lotId: string): Promise<InventoryLot> {
    const response = await this.get<InventoryLot>(`/sales/inventory/lots/${lotId}`);
    return response.data;
  }

  // Client Statistics
  async getClientStats(): Promise<{
    totalClients: number;
    activeClients: number;
    newClientsThisMonth: number;
    topClients: Client[];
  }> {
    const response = await this.get<any>('/sales/clients/stats');
    return response.data;
  }

  // Dispatch Statistics
  async getDispatchStats(): Promise<{
    totalDispatches: number;
    pendingDispatches: number;
    completedThisMonth: number;
    totalValue: number;
  }> {
    const response = await this.get<any>('/sales/dispatches/stats');
    return response.data;
  }
}

