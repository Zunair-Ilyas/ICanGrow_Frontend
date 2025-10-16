// ERP API Service - Handles all ERP-related API calls
import { BaseApiService } from "./base.service";
import { API_ROUTES } from "@/constants/api-routes";
import {
	Batch,
	Strain,
	GrowthCycle,
	DailyLog,
	BatchFilters,
	DailyLogFilters,
	PaginatedResponse,
} from "./types";

export class ERPService extends BaseApiService {
	// Batch Management
	async getBatches(filters?: BatchFilters): Promise<PaginatedResponse<Batch>> {
		const response = await this.getPaginated<any>(
			API_ROUTES.ERP.BATCHES.LIST,
			filters
		);

		// API may return { success: true, data: { batches: [...], total, page, limit } }
		if (response.success && response.data) {
			const payload = response.data;
			const items = Array.isArray(payload.batches)
				? payload.batches
				: Array.isArray(payload.data)
				? payload.data
				: [];

			return {
				data: items,
				total: payload.total || 0,
				page: parseInt(payload.page) || 1,
				limit: parseInt(payload.limit) || 50,
				totalPages: payload.totalPages || 1,
			};
		}

		// Fallback: if response is already paginated
		return (
			response.data || { data: [], total: 0, page: 1, limit: 50, totalPages: 1 }
		);
	}

	async getBatchById(batchId: string): Promise<Batch> {
		const response = await this.get<Batch>(
			API_ROUTES.ERP.BATCHES.DETAILS(batchId)
		);
		return response.data;
	}

	async createBatch(batchData: Partial<Batch>): Promise<Batch> {
		const response = await this.post<Batch>(
			API_ROUTES.ERP.BATCHES.CREATE,
			batchData
		);
		return response.data;
	}

	async updateBatch(
		batchId: string,
		batchData: Partial<Batch>
	): Promise<Batch> {
		const response = await this.put<Batch>(
			API_ROUTES.ERP.BATCHES.UPDATE(batchId),
			batchData
		);
		return response.data;
	}

	async deleteBatch(batchId: string): Promise<void> {
		await this.delete(API_ROUTES.ERP.BATCHES.DELETE(batchId));
	}

	// Strain Management
	async getStrains(filters?: {
		q?: string;
		is_active?: boolean;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<Strain>> {
		const response = await this.getPaginated<Strain>(
			API_ROUTES.ERP.STRAINS.LIST,
			filters
		);
		return response.data;
	}

	async getStrainById(strainId: string): Promise<Strain> {
		const response = await this.get<Strain>(
			API_ROUTES.ERP.STRAINS.DETAILS(strainId)
		);
		return response.data;
	}

	async createStrain(strainData: Partial<Strain>): Promise<Strain> {
		const response = await this.post<Strain>(
			API_ROUTES.ERP.STRAINS.CREATE,
			strainData
		);
		return response.data;
	}

	async updateStrain(
		strainId: string,
		strainData: Partial<Strain>
	): Promise<Strain> {
		const response = await this.put<Strain>(
			API_ROUTES.ERP.STRAINS.UPDATE(strainId),
			strainData
		);
		return response.data;
	}

	async deleteStrain(strainId: string): Promise<void> {
		await this.delete(API_ROUTES.ERP.STRAINS.DELETE(strainId));
	}

	// Growth Cycle Management
	async getGrowthCycles(filters?: {
		q?: string;
		status?: string;
		start_date_from?: string;
		start_date_to?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<GrowthCycle>> {
		const response = await this.getPaginated<GrowthCycle>(
			API_ROUTES.ERP.GROWTH_CYCLES.LIST,
			filters
		);
		return response.data;
	}

	async getGrowthCycleById(cycleId: string): Promise<GrowthCycle> {
		const response = await this.get<GrowthCycle>(
			API_ROUTES.ERP.GROWTH_CYCLES.DETAILS(cycleId)
		);
		return response.data;
	}

	async createGrowthCycle(
		cycleData: Partial<GrowthCycle>
	): Promise<GrowthCycle> {
		const response = await this.post<GrowthCycle>(
			API_ROUTES.ERP.GROWTH_CYCLES.CREATE,
			cycleData
		);
		return response.data;
	}

	async updateGrowthCycle(
		cycleId: string,
		cycleData: Partial<GrowthCycle>
	): Promise<GrowthCycle> {
		const response = await this.put<GrowthCycle>(
			API_ROUTES.ERP.GROWTH_CYCLES.UPDATE(cycleId),
			cycleData
		);
		return response.data;
	}

	async deleteGrowthCycle(cycleId: string): Promise<void> {
		await this.delete(API_ROUTES.ERP.GROWTH_CYCLES.DELETE(cycleId));
	}

	// Daily Logs Management
	async getDailyLogs(
		filters?: DailyLogFilters
	): Promise<PaginatedResponse<DailyLog>> {
		const response = await this.getPaginated<DailyLog>(
			API_ROUTES.ERP.DAILY_LOGS.LIST,
			filters
		);
		return response.data;
	}

	async getDailyLogById(logId: string): Promise<DailyLog> {
		const response = await this.get<DailyLog>(
			API_ROUTES.ERP.DAILY_LOGS.DETAILS(logId)
		);
		return response.data;
	}

	async createDailyLog(logData: Partial<DailyLog>): Promise<DailyLog> {
		const response = await this.post<DailyLog>(
			API_ROUTES.ERP.DAILY_LOGS.CREATE,
			logData
		);
		return response.data;
	}

	async updateDailyLog(
		logId: string,
		logData: Partial<DailyLog>
	): Promise<DailyLog> {
		const response = await this.put<DailyLog>(
			API_ROUTES.ERP.DAILY_LOGS.UPDATE(logId),
			logData
		);
		return response.data;
	}

	// Finished Goods Management
	async getFinishedGoods(filters?: {
		strain_name?: string;
		qa_status?: string;
		batch_id?: string;
		storage_location?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<any>> {
		const response = await this.getPaginated<any>(
			API_ROUTES.ERP.FINISHED_GOODS.LIST,
			filters
		);
		return response.data;
	}

	async getFinishedGoodById(itemId: string): Promise<any> {
		const response = await this.get<any>(
			API_ROUTES.ERP.FINISHED_GOODS.DETAILS(itemId)
		);
		return response.data;
	}

	async updateFinishedGood(itemId: string, itemData: any): Promise<any> {
		const response = await this.put<any>(
			API_ROUTES.ERP.FINISHED_GOODS.UPDATE(itemId),
			itemData
		);
		return response.data;
	}

	async deleteFinishedGood(itemId: string): Promise<void> {
		await this.delete(API_ROUTES.ERP.FINISHED_GOODS.DELETE(itemId));
	}

	// Packaging Management
	async getPackaging(filters?: {
		batch_id?: string;
		status?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<any>> {
		const response = await this.getPaginated<any>(
			API_ROUTES.ERP.PACKAGING.LIST,
			filters
		);
		return response.data;
	}

	async getPackagingById(packagingId: string): Promise<any> {
		const response = await this.get<any>(
			API_ROUTES.ERP.PACKAGING.DETAILS(packagingId)
		);
		return response.data;
	}

	async createPackaging(packagingData: any): Promise<any> {
		const response = await this.post<any>(
			API_ROUTES.ERP.PACKAGING.CREATE,
			packagingData
		);
		return response.data;
	}

	// Waste Management
	async getWaste(filters?: {
		batch_id?: string;
		waste_type?: string;
		disposal_method?: string;
		date_from?: string;
		date_to?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<any>> {
		const response = await this.getPaginated<any>(
			API_ROUTES.ERP.WASTE_MANAGEMENT.LIST,
			filters
		);
		return response.data;
	}

	async getWasteById(recordId: string): Promise<any> {
		const response = await this.get<any>(
			API_ROUTES.ERP.WASTE_MANAGEMENT.DETAILS(recordId)
		);
		return response.data;
	}

	async createWaste(wasteData: any): Promise<any> {
		const response = await this.post<any>(
			API_ROUTES.ERP.WASTE_MANAGEMENT.CREATE,
			wasteData
		);
		return response.data;
	}

	// Review Management
	async getBatchReview(batchId: string): Promise<any> {
		const response = await this.get<any>(
			API_ROUTES.ERP.REVIEW_STAGE.LIST(batchId)
		);
		return response.data;
	}

	async submitBatchReview(batchId: string, reviewData: any): Promise<any> {
		const response = await this.post<any>(
			API_ROUTES.ERP.REVIEW_STAGE.LIST(batchId),
			reviewData
		);
		return response.data;
	}

	// Inventory Management
	async getInventoryLots(filters?: {
		stage?: string;
		status?: string;
		coa_approved?: boolean;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<any>> {
		// The API returns inventory lots directly as an array
		const response = await this.get<any[]>(
			API_ROUTES.ERP.INVENTORY.LOTS,
			filters
		);

		// Convert direct array response to paginated format
		return {
			data: response.data,
			total: response.data.length,
			page: 1,
			limit: response.data.length,
			totalPages: 1,
		};
	}

	async getInventoryLotById(lotId: string): Promise<any> {
		const response = await this.get<any>(
			API_ROUTES.ERP.INVENTORY.LOT_DETAILS(lotId)
		);
		return response.data;
	}

	// Batch Yield Analysis
	async getBatchYieldAnalysis(): Promise<{ success: boolean; data: any[] }> {
		const response = await this.get<any[]>("/erp/batch-yield-analysis");
		return {
			success: true,
			data: response.data,
		};
	}
}
