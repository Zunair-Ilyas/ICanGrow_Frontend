import axios from 'axios';
import { API_ROUTES } from '@/constants/api-routes';

export interface Stage {
  id: string;
  name: string;
  description?: string;
  duration_days?: number;
  order_index: number;
  is_active: boolean;
  requirements?: string;
  created_at: string;
  updated_at: string;
}

export interface BatchStage {
  id: string;
  batch_id: string;
  stage_id: string;
  status: 'pending' | 'active' | 'completed' | 'skipped';
  started_at?: string;
  completed_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  stages?: Stage;
}

export interface StageFilters {
  is_active?: boolean;
  page?: number;
  limit?: number;
}

export interface CreateStageData {
  name: string;
  description?: string;
  duration_days?: number;
  order_index?: number;
  is_active?: boolean;
  requirements?: string;
}

export interface CreateBatchStageData {
  stage_id: string;
  status?: string;
  started_at?: string;
  completed_at?: string;
  notes?: string;
}

export const stagesApi = {
  // List Stages
  getStages: async (filters: StageFilters = {}) => {
    const response = await axios.get('/stages', { params: filters });
    return response.data;
  },

  // Get Stage by ID
  getStageById: async (stageId: string) => {
    const response = await axios.get(`/stages/${stageId}`);
    return response.data;
  },

  // Create Stage
  createStage: async (stageData: CreateStageData) => {
    const response = await axios.post('/stages', stageData);
    return response.data;
  },

  // Update Stage
  updateStage: async (stageId: string, updates: Partial<Stage>) => {
    const response = await axios.put(`/stages/${stageId}`, updates);
    return response.data;
  },

  // Get Batch Stages
  getBatchStages: async (batchId: string) => {
    const response = await axios.get(`/stages/batch/${batchId}`);
    return response.data;
  },

  // Create Batch Stages
  createBatchStages: async (batchId: string, stages: CreateBatchStageData[]) => {
    const response = await axios.post(`/stages/batch/${batchId}`, { stages });
    return response.data;
  },

  // Activate Batch Stage
  activateBatchStage: async (batchStageId: string) => {
    const response = await axios.patch(`/stages/batch-stages/${batchStageId}/activate`);
    return response.data;
  },

  // Complete Batch Stage
  completeBatchStage: async (batchStageId: string) => {
    const response = await axios.patch(`/stages/batch-stages/${batchStageId}/complete`);
    return response.data;
  },

  // Update Batch Stage
  updateBatchStage: async (batchStageId: string, updates: Partial<BatchStage>) => {
    const response = await axios.put(`/stages/batch-stages/${batchStageId}`, updates);
    return response.data;
  }
};
