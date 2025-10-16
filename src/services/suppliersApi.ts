import axios from 'axios';
import { API_ROUTES } from '@/constants/api-routes';

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  contact_person: string | null;
  address: string | null;
  supplier_type: string;
  status: 'active' | 'inactive';
  approval_status: 'pending' | 'approved' | 'rejected' | 'archived';
  license_number: string | null;
  tax_id: string | null;
  payment_terms: string | null;
  notes: string | null;
  created_by: string;
  approved_by: string | null;
  approval_date: string | null;
  created_at: string;
  updated_at: string;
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
  phone?: string;
  contact_person?: string;
  address?: string;
  supplier_type: string;
  license_number?: string;
  tax_id?: string;
  payment_terms?: string;
  notes?: string;
}

export interface ApproveSupplierData {
  status: 'approved' | 'rejected';
}

export const suppliersApi = {
  // List Suppliers
  getSuppliers: async (filters: SupplierFilters = {}) => {
    const response = await axios.get(API_ROUTES.SUPPLIERS.LIST, { params: filters });
    return response.data;
  },

  // Get Supplier by ID
  getSupplierById: async (id: string) => {
    const response = await axios.get(API_ROUTES.SUPPLIERS.DETAILS(id));
    return response.data;
  },

  // Create Supplier
  createSupplier: async (supplierData: CreateSupplierData) => {
    const response = await axios.post(API_ROUTES.SUPPLIERS.CREATE, supplierData);
    return response.data;
  },

  // Update Supplier
  updateSupplier: async (id: string, updates: Partial<Supplier>) => {
    const response = await axios.patch(API_ROUTES.SUPPLIERS.UPDATE(id), updates);
    return response.data;
  },

  // Approve/Reject Supplier
  approveSupplier: async (supplierId: string, status: 'approved' | 'rejected') => {
    const response = await axios.patch(API_ROUTES.SUPPLIERS.APPROVE(supplierId), { status });
    return response.data;
  },

  // Archive Supplier
  archiveSupplier: async (id: string) => {
    const response = await axios.patch(API_ROUTES.SUPPLIERS.ARCHIVE(id));
    return response.data;
  }
};
