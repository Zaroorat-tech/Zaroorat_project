import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { OTPInput } from '../OTPInput';

describe('<OTPInput />', () => {
  it('strips non-numeric characters', async () => {
    const onChange = jest.fn();
    await render(<OTPInput value="" onChange={onChange} />);
    fireEvent.changeText(screen.getByTestId('otp-hidden-input'), '1a2b3c');
    expect(onChange).toHaveBeenCalledWith('123');
  });

  it('caps input at 6 digits', async () => {
    const onChange = jest.fn();
    await render(<OTPInput value="" onChange={onChange} />);
    fireEvent.changeText(screen.getByTestId('otp-hidden-input'), '1234567890');
    expect(onChange).toHaveBeenCalledWith('123456');
  });

  it('renders each entered digit in a box', async () => {
    await render(<OTPInput value="426" onChange={jest.fn()} />);
    expect(screen.getByText('4')).toBeTruthy();
    expect(screen.getByText('2')).toBeTruthy();
    expect(screen.getByText('6')).toBeTruthy();
  });

  it('respects a custom length', async () => {
    const onChange = jest.fn();
    await render(<OTPInput value="" onChange={onChange} length={4} />);
    fireEvent.changeText(screen.getByTestId('otp-hidden-input'), '123456');
    expect(onChange).toHaveBeenCalledWith('1234');
  });
});
