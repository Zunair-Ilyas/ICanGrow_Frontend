// Clients API Service - Handles all client-related API calls
import { BaseApiService } from './base.service';
import { PaginatedResponse } from './types';
import { API_ROUTES } from '@/constants/api-routes';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  license_number: string;
  client_type: string;
  status: 'active' | 'prospect' | 'archived';
  notes?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ClientFilters {
  search?: string;
  status?: 'active' | 'prospect' | 'archived';
  type?: string;
  page?: number;
  limit?: number;
}

export interface ClientStats {
  total_clients: number;
  active_clients: number;
  prospect_clients: number;
  archived_clients: number;
}

export class ClientsService extends BaseApiService {
  // Get all clients
  async getClients(filters?: ClientFilters): Promise<PaginatedResponse<Client>> {
    // The API returns clients directly as an array
    const response = await this.get<Client[]>(API_ROUTES.CLIENTS.LIST, filters);
    
    // Convert direct array response to paginated format
    return {
      data: response.data,
      total: response.data.length,
      page: 1,
      limit: response.data.length,
      totalPages: 1
    };
  }

  // Get client by ID
  async getClientById(clientId: string): Promise<Client> {
    const response = await this.get<Client>(API_ROUTES.CLIENTS.DETAILS(clientId));
    return response.data;
  }

  // Create client
  async createClient(clientData: Partial<Client>): Promise<Client> {
    const response = await this.post<Client>(API_ROUTES.CLIENTS.CREATE, clientData);
    return response.data;
  }

  // Update client
  async updateClient(clientId: string, clientData: Partial<Client>): Promise<Client> {
    const response = await this.patch<Client>(API_ROUTES.CLIENTS.UPDATE(clientId), clientData);
    return response.data;
  }

  // Archive client
  async archiveClient(clientId: string): Promise<void> {
    await this.patch<void>(API_ROUTES.CLIENTS.ARCHIVE(clientId));
  }

  // Delete client
  async deleteClient(clientId: string): Promise<void> {
    await this.delete<void>(API_ROUTES.CLIENTS.DELETE(clientId));
  }

  // Get client statistics
  async getClientStats(): Promise<ClientStats> {
    try {
      const response = await this.get<ClientStats>(API_ROUTES.CLIENTS.STATS);
      return response.data;
    } catch (error) {
      // If stats endpoint doesn't exist, calculate from clients data
      console.log('Stats endpoint not available, calculating from clients data');
      const clientsResponse = await this.get<Client[]>(API_ROUTES.CLIENTS.LIST);
      const clients = clientsResponse.data;
      
      return {
        total_clients: clients.length,
        active_clients: clients.filter(c => c.status === 'active').length,
        prospect_clients: clients.filter(c => c.status === 'prospect').length,
        archived_clients: clients.filter(c => c.status === 'archived').length
      };
    }
  }
}
