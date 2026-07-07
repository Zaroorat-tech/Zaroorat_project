import { phoneSchema } from '../phone.schema';
import { otpSchema } from '../otp.schema';
import { REGEX } from '../../../../core/constants/regex';

describe('phoneSchema', () => {
  it('accepts exactly 10 digits', () => {
    expect(phoneSchema.safeParse({ phoneNumber: '6005774525' }).success).toBe(true);
  });

  it.each(['123456789', '12345', '', '1'])('rejects fewer than 10 digits: %s', (n) => {
    expect(phoneSchema.safeParse({ phoneNumber: n }).success).toBe(false);
  });

  it('rejects more than 10 digits', () => {
    expect(phoneSchema.safeParse({ phoneNumber: '12345678901' }).success).toBe(false);
  });

  it.each(['abcdefghij', '600577452a', '60057-4525', '+916005774525'])(
    'rejects non-numeric input: %s',
    (n) => {
      expect(phoneSchema.safeParse({ phoneNumber: n }).success).toBe(false);
    },
  );

  it('surfaces the required message for an empty value', () => {
    const result = phoneSchema.safeParse({ phoneNumber: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toMatch(/required/i);
    }
  });
});

describe('otpSchema', () => {
  it('accepts exactly 6 digits', () => {
    expect(otpSchema.safeParse({ otp: '123456' }).success).toBe(true);
  });

  it.each(['12345', '1234567', '', '12 34 56'])('rejects invalid length/format: %s', (v) => {
    expect(otpSchema.safeParse({ otp: v }).success).toBe(false);
  });

  it('rejects non-numeric codes', () => {
    expect(otpSchema.safeParse({ otp: '12345a' }).success).toBe(false);
  });
});

describe('REGEX', () => {
  it('PHONE matches 10 digits only', () => {
    expect(REGEX.PHONE.test('6005774525')).toBe(true);
    expect(REGEX.PHONE.test('600577452')).toBe(false);
    expect(REGEX.PHONE.test('60057745250')).toBe(false);
  });

  it('OTP matches 6 digits only', () => {
    expect(REGEX.OTP.test('123456')).toBe(true);
    expect(REGEX.OTP.test('12345')).toBe(false);
  });

  it('EMAIL matches a basic address', () => {
    expect(REGEX.EMAIL.test('rider@zaroorat.com')).toBe(true);
    expect(REGEX.EMAIL.test('not-an-email')).toBe(false);
  });
});
