import { AuthApi } from '../auth.api';
import { AuthMapper } from '../auth.mapper';
import { authMockData } from '../auth.mock';

describe('AuthMapper', () => {
  it('toSession maps token and isFirstLogin', () => {
    expect(AuthMapper.toSession({ token: 'abc', isFirstLogin: true })).toEqual({
      token: 'abc',
      isFirstLogin: true,
    });
  });

  it('toSession defaults isFirstLogin to false when missing', () => {
    expect(AuthMapper.toSession({ token: 'abc' })).toEqual({ token: 'abc', isFirstLogin: false });
  });

  it('toError falls back to a generic message', () => {
    expect(AuthMapper.toError({}).message).toBe('Unknown network error');
    expect(AuthMapper.toError({ message: 'boom' }).message).toBe('boom');
  });
});

describe('authMockData', () => {
  it('validates only the canonical OTP', () => {
    expect(authMockData.isValidOTP('123456')).toBe(true);
    expect(authMockData.isValidOTP('000000')).toBe(false);
  });

  it('generates a prefixed mock token', () => {
    expect(authMockData.generateToken()).toMatch(/^mock_jwt_/);
  });
});

describe('AuthApi (fake timers)', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('sendOTP resolves success', async () => {
    const p = AuthApi.sendOTP('6005774525');
    jest.advanceTimersByTime(800);
    await expect(p).resolves.toEqual({ success: true });
  });

  it('verifyOTP succeeds with the valid code and returns a session', async () => {
    const p = AuthApi.verifyOTP('6005774525', '123456');
    jest.advanceTimersByTime(1000);
    const res = await p;
    expect(res.success).toBe(true);
    expect(res.data?.token).toMatch(/^mock_jwt_/);
    expect(res.data?.isFirstLogin).toBe(true);
  });

  it('verifyOTP fails with an invalid code', async () => {
    const p = AuthApi.verifyOTP('6005774525', '000000');
    jest.advanceTimersByTime(1000);
    await expect(p).resolves.toEqual({ success: false, message: 'Invalid OTP' });
  });
});
