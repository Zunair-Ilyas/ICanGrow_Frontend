// API Service Utilities

import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT } from './constants';

/**
 * Validates and ensures limit is within acceptable bounds
 * @param limit - The requested limit
 * @returns A safe limit value (between 1 and MAX_PAGE_LIMIT)
 */
export function validateLimit(limit?: number): number {
  if (!limit || limit <= 0) {
    return DEFAULT_PAGE_LIMIT;
  }
  
  return Math.min(limit, MAX_PAGE_LIMIT);
}

/**
 * Validates pagination parameters
 * @param params - The pagination parameters
 * @returns Safe pagination parameters with validated limits
 */
export function validatePaginationParams(params?: Record<string, any>): Record<string, any> {
  if (!params) {
    return { limit: DEFAULT_PAGE_LIMIT };
  }
  
  return {
    ...params,
    limit: validateLimit(params.limit),
    page: Math.max(1, params.page || 1)
  };
}

/**
 * Filters out empty or invalid parameters
 * @param params - The API parameters
 * @returns Filtered parameters with only valid values
 */
export function filterEmptyParams(params?: Record<string, any>): Record<string, any> {
  if (!params) {
    return {};
  }

  return Object.entries(params).reduce((acc, [key, value]) => {
    // Keep only non-empty values
    if (value !== undefined && 
        value !== null && 
        value !== '' && 
        value !== 'all' && // Filter out 'all' values for enum fields
        !(Array.isArray(value) && value.length === 0)) {
      acc[key] = value;
    }
    return acc;
  }, {} as Record<string, any>);
}

/**
 * Validates enum parameters to ensure they have valid values
 * @param params - The API parameters
 * @param enumFields - Array of field names that should be enum values
 * @returns Parameters with validated enum values
 */
export function validateEnumParams(
  params?: Record<string, any>, 
  enumFields: string[] = ['status', 'severity', 'priority', 'action_type', 'pass_fail_status']
): Record<string, any> {
  if (!params) {
    return {};
  }

  return Object.entries(params).reduce((acc, [key, value]) => {
    // For enum fields, only include if they have valid values
    if (enumFields.includes(key)) {
      if (value && value !== 'all' && value !== '') {
        acc[key] = value;
      }
    } else {
      // For non-enum fields, use normal filtering
      if (value !== undefined && value !== null && value !== '') {
        acc[key] = value;
      }
    }
    return acc;
  }, {} as Record<string, any>);
}

/**
 * Creates safe API parameters with validated limits and enum values
 * @param params - The API parameters
 * @returns Safe parameters with validated limits and enum values
 */
export function createSafeParams(params?: Record<string, any>): Record<string, any> {
  if (!params) {
    return { limit: DEFAULT_PAGE_LIMIT };
  }

  // First validate enum parameters
  const enumValidatedParams = validateEnumParams(params);
  
  // Then filter out any remaining empty parameters
  const filteredParams = filterEmptyParams(enumValidatedParams);
  
  // Finally validate pagination
  return validatePaginationParams(filteredParams);
}

