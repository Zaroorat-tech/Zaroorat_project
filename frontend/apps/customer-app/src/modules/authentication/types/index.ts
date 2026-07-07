/** Represents a country for the phone number picker. */
export type Country = {
  code: string;       // e.g. 'IN'
  name: string;       // e.g. 'India'
  dialCode: string;   // e.g. '+91'
  flag: string;       // emoji flag e.g. '🇮🇳'
};

/** Auth store shape — what we persist after a successful OTP verification. */
export type AuthUser = {
  phone: string;
  token: string;
  isFirstLogin: boolean;
};

/** Possible states for a phone submission. */
export type PhoneSubmitStatus = 'idle' | 'loading' | 'success' | 'error';

/** Possible states for an OTP submission. */
export type OTPSubmitStatus = 'idle' | 'loading' | 'success' | 'error';
