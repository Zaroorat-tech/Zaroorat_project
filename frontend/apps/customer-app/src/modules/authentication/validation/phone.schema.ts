import { z } from 'zod';
import { VALIDATION_MESSAGES } from './messages';
import { REGEX } from '../../../core/constants/regex';

export const phoneSchema = z.object({
  phoneNumber: z.string()
    .min(1, { message: VALIDATION_MESSAGES.PHONE_REQUIRED })
    .regex(REGEX.PHONE, { message: VALIDATION_MESSAGES.INVALID_PHONE }),
});

export type PhoneFormValues = z.infer<typeof phoneSchema>;
