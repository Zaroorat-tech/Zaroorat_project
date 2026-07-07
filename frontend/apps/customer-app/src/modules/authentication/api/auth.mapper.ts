import { ApiResponse } from '../../../core/types';

/**
 * Maps raw API responses into our standardized application models.
 */
export const AuthMapper = {
  toSession: (response: any) => ({
    token: response.token,
    isFirstLogin: response.isFirstLogin ?? false,
  }),
  toError: (error: any) => ({
    message: error?.message || 'Unknown network error',
  }),
};
