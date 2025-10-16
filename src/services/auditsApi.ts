import axios from 'axios';
import { API_ROUTES } from '@/constants/api-routes';

export interface Audit {
  id: string;
  audit_number: string;
  title: string;
  type: string;
  scheduled_date: string;
  auditor: string;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  description?: string;
  scope?: string;
  objectives?: string;
  criteria?: string;
  results?: string;
  recommendations?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
}

export interface AuditFilters {
  status?: string;
  type?: string;
  date_from?: string;
  date_to?: string;
  auditor?: string;
  page?: number;
  limit?: number;
}

export interface CreateAuditData {
  title: string;
  type: string;
  scheduled_date: string;
  auditor: string;
  description?: string;
  scope?: string;
  objectives?: string;
  criteria?: string;
}

export interface CompleteAuditData {
  results?: string;
  recommendations?: string;
  completed_date?: string;
}

export const auditsApi = {
  // List Audits
  getAudits: async (filters: AuditFilters = {}) => {
    const response = await axios.get('/audits', { params: filters });
    return response.data;
  },

  // Create Audit
  createAudit: async (auditData: CreateAuditData) => {
    const response = await axios.post('/audits', auditData);
    return response.data;
  },

  // Get Audit by ID
  getAuditById: async (auditId: string) => {
    const response = await axios.get(`/audits/${auditId}`);
    return response.data;
  },

  // Update Audit
  updateAudit: async (auditId: string, updates: Partial<Audit>) => {
    const response = await axios.put(`/audits/${auditId}`, updates);
    return response.data;
  },

  // Complete Audit
  completeAudit: async (auditId: string, completionData: CompleteAuditData) => {
    const response = await axios.post(`/audits/${auditId}/complete`, completionData);
    return response.data;
  }
};
