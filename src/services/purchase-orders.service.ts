// Purchase Orders API Service - Handles all purchase order-related API calls
import { BaseApiService } from './base.service';
import { PaginatedResponse } from './types';
import { API_ROUTES } from '@/constants/api-routes';

export interface PurchaseOrderItem {
  id: string;
  po_id: string;
  product_name: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  unit_of_measure: string;
}

export interface PurchaseOrder {
  id: string;
  po_number: string;
  supplier_id: string;
  status: 'pending' | 'approved' | 'delivered';
  priority: 'low' | 'medium' | 'high';
  total_amount: number;
  currency: string;
  expected_delivery_date: string;
  notes?: string;
  created_by: string;
  approved_by?: string;
  approval_date?: string;
  fulfilled_at?: string;
  created_at: string;
  updated_at: string;
  suppliers?: {
    name: string;
    email: string;
    phone: string;
    contact_person: string;
    address: string;
  };
}

export interface PurchaseOrderFilters {
  searchTerm?: string;
  status?: 'pending' | 'approved' | 'delivered';
  supplier_id?: string;
  priority?: 'low' | 'medium' | 'high';
  page?: number;
  limit?: number;
}

export interface CreatePurchaseOrderData {
  po: {
    po_number: string;
    supplier_id: string;
    status: 'pending' | 'approved' | 'delivered';
    priority: 'low' | 'medium' | 'high';
    total_amount: number;
    currency: string;
    expected_delivery_date: string;
    notes?: string;
  };
  items: {
    product_name: string;
    description: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    unit_of_measure: string;
  }[];
}

export class PurchaseOrdersService extends BaseApiService {
  // Get all purchase orders
  async getPurchaseOrders(filters?: PurchaseOrderFilters): Promise<PaginatedResponse<PurchaseOrder>> {
    // The API returns purchase orders directly as an array
    const response = await this.get<PurchaseOrder[]>(API_ROUTES.PURCHASE_ORDERS.LIST, filters);
    
    // Convert direct array response to paginated format
    return {
      data: response.data,
      total: response.data.length,
      page: 1,
      limit: response.data.length,
      totalPages: 1
    };
  }

  // Get purchase order by ID
  async getPurchaseOrderById(poId: string): Promise<PurchaseOrder> {
    const response = await this.get<PurchaseOrder>(API_ROUTES.PURCHASE_ORDERS.DETAILS(poId));
    return response.data;
  }

  // Get purchase order items
  async getPurchaseOrderItems(poId: string): Promise<PurchaseOrderItem[]> {
    const response = await this.get<PurchaseOrderItem[]>(API_ROUTES.PURCHASE_ORDERS.ITEMS(poId));
    return response.data;
  }

  // Create purchase order
  async createPurchaseOrder(poData: CreatePurchaseOrderData): Promise<PurchaseOrder> {
    const response = await this.post<PurchaseOrder>(API_ROUTES.PURCHASE_ORDERS.CREATE, poData);
    return response.data;
  }

  // Update purchase order
  async updatePurchaseOrder(poId: string, poData: Partial<CreatePurchaseOrderData['po']>): Promise<PurchaseOrder> {
    const response = await this.patch<PurchaseOrder>(API_ROUTES.PURCHASE_ORDERS.UPDATE(poId), poData);
    return response.data;
  }

  // Approve purchase order
  async approvePurchaseOrder(poId: string): Promise<PurchaseOrder> {
    const response = await this.patch<PurchaseOrder>(API_ROUTES.PURCHASE_ORDERS.APPROVE(poId));
    return response.data;
  }

  // Mark purchase order as delivered
  async deliverPurchaseOrder(poId: string): Promise<PurchaseOrder> {
    const response = await this.patch<PurchaseOrder>(API_ROUTES.PURCHASE_ORDERS.DELIVER(poId));
    return response.data;
  }

  // Delete purchase order
  async deletePurchaseOrder(poId: string): Promise<void> {
    await this.delete<void>(API_ROUTES.PURCHASE_ORDERS.DELETE(poId));
  }
}