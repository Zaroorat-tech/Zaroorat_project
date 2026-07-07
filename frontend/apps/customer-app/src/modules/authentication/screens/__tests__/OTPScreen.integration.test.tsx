import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { OTPScreen } from '../OTPScreen';
import { useAuthStore } from '../../store/auth.store';

beforeEach(() => {
  useAuthStore.setState({ phoneNumber: '6005774525', user: null });
});

describe('OTPScreen (integration)', () => {
  it('shows the destination number in the header', async () => {
    await render(<OTPScreen />);
    expect(screen.getByText('+91 6005774525')).toBeTruthy();
  });

  it('auto-verifies a correct code and routes to the permission screen', async () => {
    await render(<OTPScreen />);
    fireEvent.changeText(screen.getByTestId('otp-hidden-input'), '123456');

    // Auto-submit (300ms) + mock verifyOTP (1000ms) → replace.
    await waitFor(
      () => expect(router.replace).toHaveBeenCalledWith('/auth/permission/location'),
      { timeout: 3000 },
    );
    expect(useAuthStore.getState().user?.phone).toBe('6005774525');
  });

  it('surfaces an error for an invalid code and does not navigate', async () => {
    await render(<OTPScreen />);
    fireEvent.changeText(screen.getByTestId('otp-hidden-input'), '000000');

    await waitFor(() => expect(screen.getByText('Invalid OTP')).toBeTruthy(), { timeout: 3000 });
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('navigates back to the phone screen via Change', async () => {
    await render(<OTPScreen />);
    fireEvent.press(screen.getByText('Change'));
    expect(router.replace).toHaveBeenCalledWith('/auth/phone');
  });
});
