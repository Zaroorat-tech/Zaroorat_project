export const authMockData = {
  isValidOTP: (otp: string) => otp === '123456',
  generateToken: () => `mock_jwt_${Math.random().toString(36).substring(7)}`,
};
