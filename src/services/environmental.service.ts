// Environmental API Service - Handles environmental monitoring API calls
import { BaseApiService } from './base.service';
import {
  EnvironmentalReading,
  EnvironmentalFilters,
  PaginatedResponse
} from './types';

export class EnvironmentalService extends BaseApiService {
  // Environmental Readings
  async getEnvironmentalReadings(filters?: EnvironmentalFilters): Promise<PaginatedResponse<EnvironmentalReading>> {
    const response = await this.getPaginated<EnvironmentalReading>('/qms/environment', filters);
    return response.data;
  }

  async getEnvironmentalByBatch(batchId: string): Promise<EnvironmentalReading[]> {
    const response = await this.get<EnvironmentalReading[]>(`/qms/environment/batch/${batchId}`);
    return response.data;
  }

  async getEnvironmentalByRoom(roomName: string): Promise<EnvironmentalReading[]> {
    const response = await this.get<EnvironmentalReading[]>(`/qms/environment/room/${roomName}`);
    return response.data;
  }

  async getEnvironmentalSummary(filters?: {
    date_from?: string;
    date_to?: string;
    room_name?: string;
  }): Promise<any> {
    const response = await this.get<any>('/qms/environment/summary', filters);
    return response.data;
  }

  async createEnvironmentalReading(readingData: Partial<EnvironmentalReading>): Promise<EnvironmentalReading> {
    const response = await this.post<EnvironmentalReading>('/qms/environment', readingData);
    return response.data;
  }

  async updateEnvironmentalReading(readingId: string, readingData: Partial<EnvironmentalReading>): Promise<EnvironmentalReading> {
    const response = await this.put<EnvironmentalReading>(`/qms/environment/${readingId}`, readingData);
    return response.data;
  }

  async deleteEnvironmentalReading(readingId: string): Promise<void> {
    await this.delete(`/qms/environment/${readingId}`);
  }
}

