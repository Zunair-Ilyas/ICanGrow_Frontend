import axios from 'axios';
import { API_ROUTES } from '@/constants/api-routes';

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  details?: any;
  created_at: string;
  user?: {
    email: string;
    full_name: string;
  };
}

export interface AuditLogFilters {
  user_id?: string;
  action?: string;
  resource_type?: string;
  resource_id?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

export interface CreateAuditLogData {
  action: string;
  resource_type: string;
  resource_id?: string;
  details?: any;
}

export const auditLogsApi = {
  // List Audit Logs
  getAuditLogs: async (filters: AuditLogFilters = {}) => {
    const response = await axios.get('/audit-logs', { params: filters });
    return response.data;
  },

  // Create Audit Log
  createAuditLog: async (auditLogData: CreateAuditLogData) => {
    const response = await axios.post('/audit-logs', auditLogData);
    return response.data;
  },

  // Get Audit Logs by Resource
  getAuditLogsByResource: async (resourceType: string, resourceId: string) => {
    const response = await axios.get(`/audit-logs/resource/${resourceType}/${resourceId}`);
    return response.data;
  },

  // Get Audit Logs by User
  getAuditLogsByUser: async (userId: string) => {
    const response = await axios.get(`/audit-logs/user/${userId}`);
    return response.data;
  },

  // Log EBR Export
  logEBRExport: async (ebrId: string, exportType: string, format: string) => {
    const response = await axios.post('/audit-logs/ebr-export', {
      ebr_id: ebrId,
      export_type: exportType,
      format
    });
    return response.data;
  },

  // Log Delivery Note Generation
  logDeliveryNoteGeneration: async (dispatchId: string, format: string) => {
    const response = await axios.post('/audit-logs/delivery-note', {
      dispatch_id: dispatchId,
      format
    });
    return response.data;
  }
};
