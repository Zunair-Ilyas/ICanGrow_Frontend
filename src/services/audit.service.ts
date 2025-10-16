// Audit API Service - Handles all Audit Management API calls
import { BaseApiService } from './base.service';
import {
  Audit,
  AuditFinding,
  AuditFilters,
  PaginatedResponse
} from './types';

export class AuditService extends BaseApiService {
  // Internal Audits
  async getAudits(filters?: AuditFilters): Promise<PaginatedResponse<Audit>> {
    const response = await this.getPaginated<Audit>('/audits', filters);
    return response.data;
  }

  async getAuditById(auditId: string): Promise<Audit> {
    const response = await this.get<Audit>(`/audits/${auditId}`);
    return response.data;
  }

  async createAudit(auditData: Partial<Audit>): Promise<Audit> {
    const response = await this.post<Audit>('/audits', auditData);
    return response.data;
  }

  async updateAudit(auditId: string, auditData: Partial<Audit>): Promise<Audit> {
    const response = await this.put<Audit>(`/audits/${auditId}`, auditData);
    return response.data;
  }

  async deleteAudit(auditId: string): Promise<void> {
    await this.delete(`/audits/${auditId}`);
  }

  async startAudit(auditId: string): Promise<Audit> {
    const response = await this.post<Audit>(`/audits/${auditId}/start`);
    return response.data;
  }

  async completeAudit(auditId: string, completionData: { completed_date: string }): Promise<Audit> {
    const response = await this.post<Audit>(`/audits/${auditId}/complete`, completionData);
    return response.data;
  }

  async cancelAudit(auditId: string, cancellationData: { reason: string }): Promise<Audit> {
    const response = await this.post<Audit>(`/audits/${auditId}/cancel`, cancellationData);
    return response.data;
  }

  // Audit Findings
  async getAuditFindings(auditId: string): Promise<AuditFinding[]> {
    const response = await this.get<AuditFinding[]>(`/audits/${auditId}/findings`);
    return response.data;
  }

  async addAuditFinding(auditId: string, findingData: Partial<AuditFinding>): Promise<AuditFinding> {
    const response = await this.post<AuditFinding>(`/audits/${auditId}/findings`, findingData);
    return response.data;
  }

  async updateAuditFinding(findingId: string, findingData: Partial<AuditFinding>): Promise<AuditFinding> {
    const response = await this.put<AuditFinding>(`/audits/findings/${findingId}`, findingData);
    return response.data;
  }

  async deleteAuditFinding(findingId: string): Promise<void> {
    await this.delete(`/audits/findings/${findingId}`);
  }

  // Supplier Audits
  async getSupplierAudits(filters?: AuditFilters): Promise<PaginatedResponse<Audit>> {
    const response = await this.getPaginated<Audit>('/audits/suppliers', filters);
    return response.data;
  }

  async getSupplierAuditById(auditId: string): Promise<Audit> {
    const response = await this.get<Audit>(`/audits/suppliers/${auditId}`);
    return response.data;
  }

  async createSupplierAudit(auditData: Partial<Audit>): Promise<Audit> {
    const response = await this.post<Audit>('/audits/suppliers', auditData);
    return response.data;
  }

  async updateSupplierAudit(auditId: string, auditData: Partial<Audit>): Promise<Audit> {
    const response = await this.put<Audit>(`/audits/suppliers/${auditId}`, auditData);
    return response.data;
  }

  async deleteSupplierAudit(auditId: string): Promise<void> {
    await this.delete(`/audits/suppliers/${auditId}`);
  }

  // Audit Reports
  async getAuditSummary(): Promise<any> {
    const response = await this.get<any>('/audits/reports/summary');
    return response.data;
  }
}

