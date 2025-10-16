// Suppliers API Service - Handles all supplier-related API calls
import { BaseApiService } from './base.service';
import { PaginatedResponse } from './types';
import { API_ROUTES } from '@/constants/api-routes';

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  contact_person: string;
  address: string;
  supplier_type: string;
  status: 'active' | 'inactive' | 'archived';
  approval_status: 'pending' | 'approved' | 'rejected' | 'archived';
  license_number: string;
  tax_id: string;
  payment_terms: string;
  notes?: string;
  created_by: string;
  approved_by?: string;
  approval_date?: string;
  created_at: string;
  updated_at: string;
  // Additional properties used in the UI
  materials_supplied?: string[];
  quality_rating?: number;
  last_audit_date?: string;
  next_audit_date?: string;
  performance_score?: number;
  delivery_rating?: number;
  compliance_rating?: number;
}

export interface SupplierFilters {
  searchTerm?: string;
  status?: 'active' | 'inactive';
  supplier_type?: string;
  approval_status?: 'pending' | 'approved' | 'rejected' | 'archived';
  page?: number;
  limit?: number;
}

export interface CreateSupplierData {
  name: string;
  email: string;
  phone: string;
  contact_person: string;
  address: string;
  supplier_type: string;
  status: 'active' | 'inactive';
  approval_status: 'pending' | 'approved' | 'rejected' | 'archived';
  license_number: string;
  tax_id: string;
  payment_terms: string;
  notes?: string;
}

export interface ApproveSupplierData {
  status: 'approved' | 'rejected';
}

export class SuppliersService extends BaseApiService {
  // Get all suppliers
  async getSuppliers(filters?: SupplierFilters): Promise<PaginatedResponse<Supplier>> {
    // The API returns suppliers directly as an array
    const response = await this.get<Supplier[]>(API_ROUTES.SUPPLIERS.LIST, filters);
    
    // Convert direct array response to paginated format
    return {
      data: response.data,
      total: response.data.length,
      page: 1,
      limit: response.data.length,
      totalPages: 1
    };
  }

  // Get supplier by ID
  async getSupplierById(supplierId: string): Promise<Supplier> {
    const response = await this.get<Supplier>(API_ROUTES.SUPPLIERS.DETAILS(supplierId));
    return response.data;
  }

  // Create supplier
  async createSupplier(supplierData: CreateSupplierData): Promise<Supplier> {
    const response = await this.post<Supplier>(API_ROUTES.SUPPLIERS.CREATE, supplierData);
    return response.data;
  }

  // Update supplier
  async updateSupplier(supplierId: string, supplierData: Partial<CreateSupplierData>): Promise<Supplier> {
    const response = await this.patch<Supplier>(API_ROUTES.SUPPLIERS.UPDATE(supplierId), supplierData);
    return response.data;
  }

  // Approve/Reject supplier
  async approveSupplier(supplierId: string, approvalData: ApproveSupplierData): Promise<Supplier> {
    const response = await this.patch<Supplier>(API_ROUTES.SUPPLIERS.APPROVE(supplierId), approvalData);
    return response.data;
  }

  // Archive supplier
  async archiveSupplier(supplierId: string): Promise<Supplier> {
    const response = await this.patch<Supplier>(API_ROUTES.SUPPLIERS.ARCHIVE(supplierId));
    return response.data;
  }

  // Delete supplier
  async deleteSupplier(supplierId: string): Promise<void> {
    await this.delete<void>(API_ROUTES.SUPPLIERS.DELETE(supplierId));
  }
}
