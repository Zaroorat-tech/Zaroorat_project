import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PhoneScreen } from '../PhoneScreen';
import { useAuthStore } from '../../store/auth.store';

beforeEach(() => {
  useAuthStore.setState({ phoneNumber: '', user: null });
});

describe('PhoneScreen (integration)', () => {
  it('keeps Continue disabled until exactly 10 digits are entered', async () => {
    await render(<PhoneScreen />);
    const button = screen.getByRole('button', { name: 'Continue' });
    expect(button.props.accessibilityState).toMatchObject({ disabled: true });

    fireEvent.changeText(screen.getByPlaceholderText('Enter mobile number'), '60057');
    expect(screen.getByRole('button', { name: 'Continue' }).props.accessibilityState).toMatchObject(
      { disabled: true },
    );
  });

  it('enables Continue and auto-advances to the OTP screen after 10 digits', async () => {
    await render(<PhoneScreen />);
    fireEvent.changeText(screen.getByPlaceholderText('Enter mobile number'), '6005774525');

    // Enabled once the form state flushes to 10 digits.
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Continue' }).props.accessibilityState,
      ).toMatchObject({ disabled: false }),
    );

    // Auto-advance (400ms) + mock sendOTP (800ms) → navigate.
    await waitFor(() => expect(router.push).toHaveBeenCalledWith('/auth/otp'), { timeout: 3000 });
    expect(useAuthStore.getState().phoneNumber).toBe('6005774525');
  });

  it('opens the country picker from the phone input', async () => {
    await render(<PhoneScreen />);
    expect(screen.queryByText('Select Country')).toBeNull();
    fireEvent.press(screen.getByLabelText('Country code +91'));
    expect(await screen.findByText('Select Country')).toBeTruthy();
  });
});
