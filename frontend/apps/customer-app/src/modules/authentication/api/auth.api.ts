import { authMockData } from './auth.mock';
import { AuthMapper } from './auth.mapper';
import { ApiResponse } from '../../../core/types';

// In a real app, this would use the ApiClient
export const AuthApi = {
  sendOTP: async (phone: string): Promise<ApiResponse<void>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true });
      }, 800);
    });
  },

  verifyOTP: async (phone: string, otp: string): Promise<ApiResponse<{ token: string; isFirstLogin: boolean }>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (authMockData.isValidOTP(otp)) {
          const rawResponse = { token: authMockData.generateToken(), isFirstLogin: true };
          resolve({
            success: true,
            data: AuthMapper.toSession(rawResponse),
          });
        } else {
          resolve({
            success: false,
            message: 'Invalid OTP',
          });
        }
      }, 1000);
    });
  },
};
