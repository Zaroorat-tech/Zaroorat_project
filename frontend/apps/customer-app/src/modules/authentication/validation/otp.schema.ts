import { z } from 'zod';
import { VALIDATION_MESSAGES } from './messages';
import { REGEX } from '../../../core/constants/regex';

export const otpSchema = z.object({
  otp: z.string()
    .min(6, { message: VALIDATION_MESSAGES.OTP_REQUIRED })
    .regex(REGEX.OTP, { message: VALIDATION_MESSAGES.OTP_INVALID }),
});

export type OTPFormValues = z.infer<typeof otpSchema>;
