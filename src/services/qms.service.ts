// QMS API Service - Handles all Quality Management System API calls
import { BaseApiService } from "./base.service";
import { API_ROUTES } from "@/constants/api-routes";
import {
	CAPA,
	Deviation,
	EBR,
	SOP,
	Training,
	CAPAFilters,
	DeviationFilters,
	EBRFilters,
	SOPFilters,
	TrainingFilters,
	PaginatedResponse,
} from "./types";

export class QMSService extends BaseApiService {
	// CAPA Management
	async getCAPAs(filters?: CAPAFilters): Promise<PaginatedResponse<CAPA>> {
		const response = await this.get<any>("/qms/capas", filters);

		// Handle the API response structure where data is nested
		if (response.success && response.data) {
			return {
				data: response.data.capas || response.data.data || [],
				total: response.data.total || 0,
				page: parseInt(response.data.page) || 1,
				limit: parseInt(response.data.limit) || 50,
				totalPages: response.data.totalPages || 1,
			};
		}

		// Fallback for different response structure
		return {
			data: response.data || [],
			total: response.data?.length || 0,
			page: 1,
			limit: 50,
			totalPages: 1,
		};
	}

	async getCAPAById(capaId: string): Promise<CAPA> {
		const response = await this.get<CAPA>(`/qms/capas/${capaId}`);
		return response.data;
	}

	async createCAPA(capaData: Partial<CAPA>): Promise<CAPA> {
		const response = await this.post<CAPA>("/qms/capas", capaData);
		return response.data;
	}

	async updateCAPA(capaId: string, capaData: Partial<CAPA>): Promise<CAPA> {
		const response = await this.put<CAPA>(`/qms/capas/${capaId}`, capaData);
		return response.data;
	}

	async completeCAPA(capaId: string, completionData: any): Promise<CAPA> {
		const response = await this.post<CAPA>(
			`/qms/capas/${capaId}/complete`,
			completionData
		);
		return response.data;
	}

	async getCAPAsByDeviation(deviationId: string): Promise<CAPA[]> {
		const response = await this.get<CAPA[]>(
			`/qms/capas/deviation/${deviationId}`
		);
		return response.data;
	}

	// Deviation Management
	async getDeviations(
		filters?: DeviationFilters
	): Promise<PaginatedResponse<Deviation>> {
		const response = await this.get<any>("/qms/deviations", filters);

		// Handle the API response structure where data is nested
		if (response.success && response.data) {
			return {
				data: response.data.deviations || [],
				total: response.data.total || 0,
				page: parseInt(response.data.page) || 1,
				limit: parseInt(response.data.limit) || 50,
				totalPages: response.data.totalPages || 1,
			};
		}

		// Fallback for different response structure
		return {
			data: response.data || [],
			total: response.data?.length || 0,
			page: 1,
			limit: 50,
			totalPages: 1,
		};
	}

	async getDeviationById(deviationId: string): Promise<Deviation> {
		const response = await this.get<Deviation>(
			`/qms/deviations/${deviationId}`
		);
		return response.data;
	}

	async createDeviation(deviationData: Partial<Deviation>): Promise<Deviation> {
		const response = await this.post<Deviation>(
			"/qms/deviations",
			deviationData
		);
		return response.data;
	}

	async updateDeviation(
		deviationId: string,
		deviationData: Partial<Deviation>
	): Promise<Deviation> {
		const response = await this.put<Deviation>(
			`/qms/deviations/${deviationId}`,
			deviationData
		);
		return response.data;
	}

	async resolveDeviation(
		deviationId: string,
		resolutionData: any
	): Promise<Deviation> {
		const response = await this.post<Deviation>(
			`/qms/deviations/${deviationId}/resolve`,
			resolutionData
		);
		return response.data;
	}

	async getDeviationsByBatch(batchId: string): Promise<Deviation[]> {
		const response = await this.get<Deviation[]>(
			`/qms/deviations/batch/${batchId}`
		);
		return response.data;
	}

	// eBR Management
	async getEBRs(filters?: EBRFilters): Promise<PaginatedResponse<EBR>> {
		const response = await this.get<any>("/qms/ebr", filters);

		// Handle the API response structure where data is nested
		if (response.success && response.data) {
			// API may return ebr_records or ebrs or data
			const records =
				response.data.ebr_records ||
				response.data.ebrs ||
				response.data.data ||
				[];
			return {
				data: records,
				total: response.data.total || 0,
				page: parseInt(response.data.page) || 1,
				limit: parseInt(response.data.limit) || 50,
				totalPages: response.data.totalPages || 1,
			};
		}

		// Fallback for different response structure
		return {
			data: response.data || [],
			total: response.data?.length || 0,
			page: 1,
			limit: 50,
			totalPages: 1,
		};
	}

	async getEBRById(ebrId: string): Promise<EBR> {
		const response = await this.get<EBR>(`/qms/ebr/${ebrId}`);
		return response.data;
	}

	async getEBRByBatch(batchId: string): Promise<EBR> {
		const response = await this.get<EBR>(`/qms/ebr/batch/${batchId}`);
		return response.data;
	}

	async getEBRChecklist(ebrId: string): Promise<any[]> {
		const response = await this.get<any[]>(`/qms/ebr/${ebrId}/checklist`);
		return response.data;
	}

	async getEBRDetails(ebrId: string): Promise<any> {
		const response = await this.get<any>(`/qms/ebr/${ebrId}/details`);
		return response.data;
	}

	async getEBRStatistics(): Promise<any> {
		const response = await this.get<any>("/qms/ebr/statistics/overview");
		return response.data;
	}

	async createEBR(ebrData: Partial<EBR>): Promise<EBR> {
		const response = await this.post<EBR>("/qms/ebr", ebrData);
		return response.data;
	}

	async addEBRChecklistItem(ebrId: string, itemData: any): Promise<any> {
		const response = await this.post<any>(
			`/qms/ebr/${ebrId}/checklist`,
			itemData
		);
		return response.data;
	}

	async updateEBRChecklistItem(itemId: string, itemData: any): Promise<any> {
		const response = await this.put<any>(
			`/qms/ebr/checklist/${itemId}`,
			itemData
		);
		return response.data;
	}

	async approveEBR(ebrId: string, approvalData: any): Promise<EBR> {
		const response = await this.post<EBR>(
			`/qms/ebr/${ebrId}/approve`,
			approvalData
		);
		return response.data;
	}

	async rejectEBR(ebrId: string, rejectionData: any): Promise<EBR> {
		const response = await this.post<EBR>(
			`/qms/ebr/${ebrId}/reject`,
			rejectionData
		);
		return response.data;
	}

	// Environmental Monitoring
	async getEnvironmentalReadings(filters?: {
		batch_id?: string;
		room_name?: string;
		date_from?: string;
		date_to?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<any>> {
		const response = await this.getPaginated<any>("/qms/environment", filters);
		return response.data;
	}

	async getEnvironmentalByBatch(batchId: string): Promise<any[]> {
		const response = await this.get<any[]>(`/qms/environment/batch/${batchId}`);
		return response.data;
	}

	async getEnvironmentalByRoom(roomName: string): Promise<any[]> {
		const response = await this.get<any[]>(`/qms/environment/room/${roomName}`);
		return response.data;
	}

	async getEnvironmentalSummary(filters?: {
		date_from?: string;
		date_to?: string;
		room_name?: string;
	}): Promise<any> {
		const response = await this.get<any>("/qms/environment/summary", filters);
		return response.data;
	}

	// SOP Management
	async getSOPs(filters?: SOPFilters): Promise<PaginatedResponse<SOP>> {
		const response = await this.get<any>("/qms/sops", filters);

		// Handle the API response structure where data is nested
		if (response.success && response.data) {
			return {
				data: response.data.sops || [],
				total: response.data.total || 0,
				page: parseInt(response.data.page) || 1,
				limit: parseInt(response.data.limit) || 50,
				totalPages: response.data.totalPages || 1,
			};
		}

		// Fallback for different response structure
		return {
			data: response.data || [],
			total: response.data?.length || 0,
			page: 1,
			limit: 50,
			totalPages: 1,
		};
	}

	async getSOPById(sopId: string): Promise<SOP> {
		const response = await this.get<SOP>(`/qms/sops/${sopId}`);
		return response.data;
	}

	async createSOP(sopData: Partial<SOP>): Promise<SOP> {
		const response = await this.post<SOP>("/qms/sops", sopData);
		return response.data;
	}

	async updateSOP(sopId: string, sopData: Partial<SOP>): Promise<SOP> {
		const response = await this.put<SOP>(`/qms/sops/${sopId}`, sopData);
		return response.data;
	}

	async approveSOP(sopId: string): Promise<SOP> {
		const response = await this.post<SOP>(`/qms/sops/${sopId}/approve`);
		return response.data;
	}

	async getSOPsByCategory(category: string): Promise<SOP[]> {
		const response = await this.get<SOP[]>(`/qms/sops/category/${category}`);
		return response.data;
	}

	async getSOPCategories(): Promise<string[]> {
		const response = await this.get<string[]>("/qms/sops/categories/list");
		return response.data;
	}

	// Training Management
	async getTrainingRecords(
		filters?: TrainingFilters
	): Promise<PaginatedResponse<Training>> {
		const response = await this.getPaginated<Training>(
			"/qms/training",
			filters
		);
		return response.data;
	}

	async getTrainingById(trainingId: string): Promise<Training> {
		const response = await this.get<Training>(`/qms/training/${trainingId}`);
		return response.data;
	}

	async createTraining(trainingData: Partial<Training>): Promise<Training> {
		const response = await this.post<Training>("/qms/training", trainingData);
		return response.data;
	}

	async updateTraining(
		trainingId: string,
		trainingData: Partial<Training>
	): Promise<Training> {
		const response = await this.put<Training>(
			`/qms/training/${trainingId}`,
			trainingData
		);
		return response.data;
	}

	async completeTraining(
		trainingId: string,
		completionData: any
	): Promise<Training> {
		const response = await this.post<Training>(
			`/qms/training/${trainingId}/complete`,
			completionData
		);
		return response.data;
	}

	async getTrainingByUser(userId: string): Promise<Training[]> {
		const response = await this.get<Training[]>(`/qms/training/user/${userId}`);
		return response.data;
	}

	async getUsers(): Promise<any[]> {
		const response = await this.get<any[]>("/qms/training/users/list");
		return response.data;
	}

	async getSOPsForTraining(): Promise<SOP[]> {
		const response = await this.get<SOP[]>("/qms/training/sops/list");
		return response.data;
	}

	// QMS Records Management
	async getQMSRecords(filters?: {
		record_type?: string;
		status?: string;
		assigned_to?: string;
		q?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<any>> {
		const response = await this.getPaginated<any>("/qms/records", filters);
		// Normalize shape: backend may return {records, total, ...} or {data, total, ...}
		const payload: any = response.data;
		return {
			data: payload.records || payload.data || [],
			total:
				payload.total || (payload.records?.length ?? payload.data?.length ?? 0),
			page: parseInt(payload.page) || 1,
			limit: parseInt(payload.limit) || 50,
			totalPages: payload.totalPages || 1,
		};
	}

	async createQMSRecord(recordData: any): Promise<any> {
		const response = await this.post<any>("/qms/records", recordData);
		return response.data;
	}

	async updateQMSRecord(recordId: string, recordData: any): Promise<any> {
		const response = await this.put<any>(
			`/qms/records/${recordId}`,
			recordData
		);
		return response.data;
	}

	// QMS Team Management
	async getQMSTeam(): Promise<any[]> {
		const response = await this.get<any[]>("/qms/team");
		return response.data;
	}

	async assignTeamMember(assignmentData: any): Promise<any> {
		const response = await this.post<any>("/qms/team/assign", assignmentData);
		return response.data;
	}

	// QMS Schedule Management
	async getQMSSchedule(filters?: {
		date_from?: string;
		date_to?: string;
		type?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<any>> {
		const response = await this.getPaginated<any>("/qms/schedule", filters);
		return response.data;
	}

	async createScheduleEvent(eventData: any): Promise<any> {
		const response = await this.post<any>("/qms/schedule", eventData);
		return response.data;
	}

	// QMS Metrics
	async getQMSMetrics(): Promise<any> {
		const response = await this.get<any>("/qms/metrics");
		const m = response.data || {};
		const byStatus = m.records_by_status || {};
		const byType = m.records_by_type || {};

		return {
			totalRecords: m.total_records ?? 0,
			openRecords: byStatus.open ?? m.open_records ?? 0,
			completedRecords: byStatus.completed ?? m.completed_records ?? 0,
			overdueRecords: m.overdue_records ?? 0,
			deviationCount: byType.deviation ?? 0,
			correctiveActionCount:
				(byType.corrective_action ?? 0) + (byType.preventive_action ?? 0),
			inspectionPassRate: m.inspection_pass_rate ?? 0,
			recentActivity: Array.isArray(m.recent_activity)
				? m.recent_activity.length
				: 0,
			// Additional convenience values
			openDeviations: byType.deviation ?? 0,
			openCAPAs:
				(byType.corrective_action ?? 0) + (byType.preventive_action ?? 0),
			trainingCompletion: m.training_completion ?? 0,
			upcomingAudits: m.upcoming_audits ?? 0,
			environmentalAlerts: m.environmental_alerts ?? 0,
		};
	}

	// Complaints Management
	async getComplaints(filters?: {
		status?: string;
		priority?: string;
		q?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<any>> {
		const response = await this.getPaginated<any>("/qms/complaints", filters);
		return response.data;
	}

	async createComplaint(complaintData: any): Promise<any> {
		const response = await this.post<any>("/qms/complaints", complaintData);
		return response.data;
	}

	async updateComplaint(complaintId: string, complaintData: any): Promise<any> {
		const response = await this.put<any>(
			`/qms/complaints/${complaintId}`,
			complaintData
		);
		return response.data;
	}

	// Recalls Management
	async getRecalls(filters?: {
		status?: string;
		severity?: string;
		q?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<any>> {
		const response = await this.getPaginated<any>("/qms/recalls", filters);
		return response.data;
	}

	async createRecall(recallData: any): Promise<any> {
		const response = await this.post<any>("/qms/recalls", recallData);
		return response.data;
	}

	// COA Records Management
	async getCOARecords(filters?: {
		batch_id?: string;
		status?: string;
		q?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<any>> {
		const response = await this.getPaginated<any>("/qms/coa", filters);
		return response.data;
	}

	async createCOARecord(coaData: any): Promise<any> {
		const response = await this.post<any>("/qms/coa", coaData);
		return response.data;
	}

	async getCOAStats(): Promise<any> {
		const response = await this.get<any>("/qms/coa/stats");
		return response.data;
	}

	// Validation Management
	async getValidationRecords(filters?: {
		type?: string;
		status?: string;
		q?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<any>> {
		// Route updated: validation records are handled via generic QMS records
		const mappedFilters: Record<string, any> = {};
		if (filters?.status) mappedFilters.status = filters.status;
		if (filters?.q) mappedFilters.q = filters.q;
		if (filters?.page) mappedFilters.page = filters.page;
		if (filters?.limit) mappedFilters.limit = filters.limit;
		// Optional: map a provided validation type to a tag filter
		if (filters?.type) mappedFilters.tags = `validation,${filters.type}`;

		const response = await this.getPaginated<any>(
			"/qms/records",
			mappedFilters
		);
		return response.data;
	}

	async createValidationRecord(validationData: any): Promise<any> {
		// Route updated: map validation payload to generic QMS record payload
		const recordPayload: any = {
			title: validationData?.title,
			description: validationData?.validation_protocol || validationData?.scope,
			record_type: "checklist",
			status:
				validationData?.status === "planned"
					? "open"
					: validationData?.status || "open",
			severity: validationData?.severity || "medium",
			due_date: validationData?.next_due_date,
			data: {
				validation_type: validationData?.validation_type,
				scope: validationData?.scope,
				validation_protocol: validationData?.validation_protocol,
				acceptance_criteria: validationData?.acceptance_criteria,
				next_due_date: validationData?.next_due_date,
			},
			tags: ["validation"].concat(
				validationData?.validation_type ? [validationData.validation_type] : []
			),
		};

		const response = await this.post<any>("/qms/records", recordPayload);
		return response.data;
	}

	async getValidationStats(): Promise<any> {
		// Attempt to get stats from records if available
		const response = await this.get<any>("/qms/records/stats");
		return response.data;
	}

	// Environmental Thresholds
	async getEnvironmentalThresholds(): Promise<any[]> {
		const response = await this.get<any[]>("/qms/environment/thresholds");
		return response.data;
	}

	async updateEnvironmentalThresholds(thresholdsData: any): Promise<any> {
		const response = await this.put<any>(
			"/qms/environment/thresholds",
			thresholdsData
		);
		return response.data;
	}
}
