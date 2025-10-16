// Base API service class with common functionality
import apiCaller from '@/lib/api-caller';
import { API_ROUTES } from '@/constants/api-routes';
import { ApiResponse, PaginatedResponse } from './types';
import { createSafeParams } from './utils';

export class BaseApiService {
  protected async get<T>(url: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    try {
      const response = await apiCaller(url, 'GET', undefined, { params });
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  protected async post<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await apiCaller(url, 'POST', data);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  protected async put<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await apiCaller(url, 'PUT', data);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  protected async patch<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await apiCaller(url, 'PATCH', data);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  protected async delete<T>(url: string): Promise<ApiResponse<T>> {
    try {
      const response = await apiCaller(url, 'DELETE');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  protected async getPaginated<T>(
    url: string, 
    params?: Record<string, any>
  ): Promise<ApiResponse<PaginatedResponse<T>>> {
    try {
      // Ensure limit is within bounds using utility function
      const safeParams = createSafeParams(params);
      
      const response = await apiCaller(url, 'GET', undefined, { params: safeParams });
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): Error {
    if (error.response?.data?.error) {
      return new Error(error.response.data.error);
    }
    if (error.response?.data?.message) {
      return new Error(error.response.data.message);
    }
    if (error.message) {
      return new Error(error.message);
    }
    return new Error('An unexpected error occurred');
  }
}
