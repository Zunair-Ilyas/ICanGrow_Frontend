// Common API types and interfaces

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}

// ERP Types
export interface Batch {
  id: string;
  batch_number: string;
  strain_id: string;
  cycle_id: string;
  stage: string;
  location_id: string;
  room: string;
  status: 'active' | 'completed' | 'cancelled';
  start_date: string;
  expected_harvest_date?: string;
  actual_harvest_date?: string;
  created_at: string;
  updated_at: string;
}

export interface Strain {
  id: string;
  name: string;
  description?: string;
  genetics?: string;
  flowering_time_days?: number;
  thc_content?: number;
  cbd_content?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GrowthCycle {
  id: string;
  cycle_number: string;
  start_date: string;
  end_date?: string;
  status: 'active' | 'completed' | 'cancelled';
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface DailyLog {
  id: string;
  batch_id: string;
  log_date: string;
  stage: string;
  notes?: string;
  environmental_data?: any;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// QMS Types
export interface CAPA {
  id: string;
  title: string;
  description: string;
  deviation_id?: string;
  action_type: 'corrective' | 'preventive' | 'both';
  assignee?: string;
  due_date?: string;
  completion_date?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  effectiveness_review?: string;
  created_at: string;
  updated_at: string;
}

export interface Deviation {
  id: string;
  title: string;
  description: string;
  batch_id?: string;
  occurred_at: string;
  assignee?: string;
  corrective_action?: string;
  preventive_action?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  resolved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface EBR {
  id: string;
  batch_id: string;
  compliance_status?: string;
  pass_fail_status?: 'pass' | 'fail' | 'conditional';
  created_at: string;
  updated_at: string;
}

export interface SOP {
  id: string;
  title: string;
  sop_number: string;
  category: string;
  description?: string;
  version?: string;
  content?: string;
  effective_date?: string;
  review_date?: string;
  status: 'draft' | 'review' | 'approved' | 'superseded' | 'obsolete';
  created_at: string;
  updated_at: string;
}

export interface Training {
  id: string;
  user_id: string;
  sop_id: string;
  training_type: string;
  title: string;
  trainer_id?: string;
  completion_date?: string;
  expiry_date?: string;
  score?: number;
  status: 'scheduled' | 'in_progress' | 'completed' | 'expired';
  certificate_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Audit Types
export interface Audit {
  id: string;
  audit_number: string;
  title: string;
  type: 'internal' | 'external' | 'supplier';
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  scheduled_date: string;
  completed_date?: string;
  auditor: string;
  created_at: string;
  updated_at: string;
}

export interface AuditFinding {
  id: string;
  audit_id: string;
  finding_number: string;
  title: string;
  description: string;
  severity: 'minor' | 'major' | 'critical';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
  updated_at: string;
}

// Environmental Types
export interface EnvironmentalReading {
  id: string;
  batch_id?: string;
  room_name: string;
  temperature: number;
  humidity: number;
  co2_level?: number;
  light_intensity?: number;
  ph_level?: number;
  reading_date: string;
  created_by: string;
  created_at: string;
}

// Filter and Query Types
export interface BatchFilters {
  stage?: string;
  location_id?: string;
  strain_name?: string;
  status?: string;
  cycle_id?: string;
  room?: string;
  page?: number;
  limit?: number;
}

export interface DailyLogFilters {
  batch_id?: string;
  date_from?: string;
  date_to?: string;
  stage?: string;
  page?: number;
  limit?: number;
}

export interface CAPAFilters {
  deviation_id?: string;
  assignee?: string;
  action_type?: 'corrective' | 'preventive' | 'both';
  priority?: 'low' | 'medium' | 'high' | 'critical';
  status?: 'open' | 'in_progress' | 'completed' | 'cancelled';
  q?: string;
  page?: number;
  limit?: number;
}

export interface DeviationFilters {
  batch_id?: string;
  assignee?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  status?: 'open' | 'in_progress' | 'resolved' | 'closed';
  q?: string;
  page?: number;
  limit?: number;
}

export interface EBRFilters {
  batch_id?: string;
  compliance_status?: string;
  pass_fail_status?: 'pass' | 'fail' | 'conditional';
  date_from?: string;
  date_to?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export interface SOPFilters {
  category?: string;
  status?: 'draft' | 'review' | 'approved' | 'superseded' | 'obsolete';
  q?: string;
  page?: number;
  limit?: number;
}

export interface TrainingFilters {
  user_id?: string;
  training_type?: string;
  status?: 'scheduled' | 'in_progress' | 'completed' | 'expired';
  sop_id?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export interface AuditFilters {
  type?: string;
  status?: string;
  auditor?: string;
  scheduled_date_from?: string;
  scheduled_date_to?: string;
  page?: number;
  limit?: number;
}

export interface EnvironmentalFilters {
  batch_id?: string;
  room_name?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

