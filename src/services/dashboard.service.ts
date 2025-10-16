// Dashboard API Service - Handles dashboard data aggregation
import { BaseApiService } from './base.service';
import { ERPService } from './erp.service';
import { QMSService } from './qms.service';
import { AuditService } from './audit.service';
import { EnvironmentalService } from './environmental.service';
import { DEFAULT_PAGE_LIMIT } from './constants';

export interface DashboardData {
  totalBatches: number;
  activeBatches: number;
  completedBatches: number;
  totalClients: number;
  activeClients: number;
  openDeviations: number;
  environmentalAlerts: number;
  monthlyYield: number;
  yieldTrend: number;
  trainingCompletion: number;
  complianceScore: number;
  upcomingAudits: number;
  revenueThisMonth: number;
  revenueTrend: number;
}

export interface SystemHealth {
  name: string;
  status: 'optimal' | 'good' | 'warning' | 'critical';
  value: number;
}

export interface YieldTrendData {
  month: string;
  yield: number;
  target: number;
}

export interface BatchPerformanceData {
  stage: string;
  success: number;
  batches: number;
}

export interface RevenueData {
  month: string;
  revenue: number;
  costs: number;
}

export interface ComplianceData {
  category: string;
  score: number;
}

export class DashboardService extends BaseApiService {
  private erpService: ERPService;
  private qmsService: QMSService;
  private auditService: AuditService;
  private environmentalService: EnvironmentalService;

  constructor() {
    super();
    this.erpService = new ERPService();
    this.qmsService = new QMSService();
    this.auditService = new AuditService();
    this.environmentalService = new EnvironmentalService();
  }

  async getDashboardData(): Promise<DashboardData> {
    try {
      // Try to fetch data from API services, with fallback to mock data
      let batchesData, deviationsData, auditsData, trainingData, environmentalData;
      
      try {
        // Fetch data from multiple services in parallel
        [
          batchesData,
          deviationsData,
          auditsData,
          trainingData,
          environmentalData
        ] = await Promise.all([
          this.erpService.getBatches({ limit: DEFAULT_PAGE_LIMIT }),
          this.qmsService.getDeviations({ status: 'open', limit: DEFAULT_PAGE_LIMIT }),
          this.auditService.getAudits({ limit: DEFAULT_PAGE_LIMIT }),
          this.qmsService.getTrainingRecords({ limit: DEFAULT_PAGE_LIMIT }),
          this.environmentalService.getEnvironmentalReadings({ limit: DEFAULT_PAGE_LIMIT })
        ]);
      } catch (apiError) {
        console.warn('API services not available, using empty data:', apiError);
        // Use empty data when API services are not available
        batchesData = { total: 0, data: [] };
        deviationsData = { total: 0, data: [] };
        auditsData = { total: 0, data: [] };
        trainingData = { total: 0, data: [] };
        environmentalData = { total: 0, data: [] };
      }

      // Calculate metrics
      const totalBatches = batchesData.total;
      const activeBatches = batchesData.data.filter(b => b.status === 'active').length;
      const completedBatches = batchesData.data.filter(b => b.status === 'completed').length;
      const openDeviations = deviationsData.total;
      
      // Calculate upcoming audits (next 30 days)
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      const upcomingAudits = auditsData.data.filter(a => 
        a.scheduled_date && 
        new Date(a.scheduled_date) <= thirtyDaysFromNow &&
        new Date(a.scheduled_date) >= new Date()
      ).length;

      // Calculate training completion percentage
      const totalTraining = trainingData.total;
      const completedTraining = trainingData.data.filter(t => t.status === 'completed').length;
      const trainingCompletion = totalTraining > 0 ? Math.round((completedTraining / totalTraining) * 100) : 0;

      // Default values for metrics not yet implemented
      const monthlyYield = 0;
      const yieldTrend = 0;
      const complianceScore = 0;
      const revenueThisMonth = 0;
      const revenueTrend = 0;
      const environmentalAlerts = 0;

      return {
        totalBatches,
        activeBatches,
        completedBatches,
        totalClients: 0, // TODO: Implement clients API
        activeClients: 0, // TODO: Implement clients API
        openDeviations,
        environmentalAlerts,
        monthlyYield,
        yieldTrend,
        trainingCompletion,
        complianceScore,
        upcomingAudits,
        revenueThisMonth,
        revenueTrend
      };
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Return default empty data as fallback
      return {
        totalBatches: 0,
        activeBatches: 0,
        completedBatches: 0,
        totalClients: 0,
        activeClients: 0,
        openDeviations: 0,
        environmentalAlerts: 0,
        monthlyYield: 0,
        yieldTrend: 0,
        trainingCompletion: 0,
        complianceScore: 0,
        upcomingAudits: 0,
        revenueThisMonth: 0,
        revenueTrend: 0
      };
    }
  }

  async getSystemHealth(): Promise<SystemHealth[]> {
    try {
      // TODO: Implement real system health API call
      // For now, return empty array when no real data is available
      return [];
    } catch (error) {
      console.error('Error fetching system health:', error);
      return [];
    }
  }

  async getYieldTrendData(): Promise<YieldTrendData[]> {
    try {
      // TODO: Implement real yield trend API call
      // For now, return empty array when no real data is available
      return [];
    } catch (error) {
      console.error('Error fetching yield trend data:', error);
      return [];
    }
  }

  async getBatchPerformanceData(): Promise<BatchPerformanceData[]> {
    try {
      // TODO: Implement real batch performance API call
      // For now, return empty array when no real data is available
      return [];
    } catch (error) {
      console.error('Error fetching batch performance data:', error);
      return [];
    }
  }

  async getRevenueData(): Promise<RevenueData[]> {
    try {
      // TODO: Implement real revenue API call
      // For now, return empty array when no real data is available
      return [];
    } catch (error) {
      console.error('Error fetching revenue data:', error);
      return [];
    }
  }

  async getComplianceData(): Promise<ComplianceData[]> {
    try {
      // TODO: Implement real compliance API call
      // For now, return empty array when no real data is available
      return [];
    } catch (error) {
      console.error('Error fetching compliance data:', error);
      return [];
    }
  }
}
