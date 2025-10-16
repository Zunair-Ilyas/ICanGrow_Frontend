// API Service Layer - Centralized API management
export { AuthService } from './auth.service';
export { ERPService } from './erp.service';
export { QMSService } from './qms.service';
export { AuditService } from './audit.service';
export { EnvironmentalService } from './environmental.service';
export { DashboardService } from './dashboard.service';
export { SalesService } from './sales.service';
export { ClientsService, type Client, type ClientStats } from './clients.service';
export { DispatchService, type Dispatch } from './dispatch.service';
export { SuppliersService, type Supplier } from './suppliers.service';
export { PurchaseOrdersService, type PurchaseOrder, type PurchaseOrderItem } from './purchase-orders.service';

// New API Services
export { suppliersApi, type Supplier, type SupplierFilters, type CreateSupplierData } from './suppliersApi';
export { usersApi, type User, type UserFilters, type UserInvitationData, type UserInvitation } from './usersApi';
export { auditsApi, type Audit, type AuditFilters, type CreateAuditData, type CompleteAuditData } from './auditsApi';
export { stagesApi, type Stage, type BatchStage, type StageFilters, type CreateStageData, type CreateBatchStageData } from './stagesApi';
export { auditLogsApi, type AuditLog, type AuditLogFilters, type CreateAuditLogData } from './auditLogsApi';
export { authApi, type User as AuthUser } from './authApi';

// Re-export types, constants, and utilities
export type * from './types';
export * from './constants';
export * from './utils';
