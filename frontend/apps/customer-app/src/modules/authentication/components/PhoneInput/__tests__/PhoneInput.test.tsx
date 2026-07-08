import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { PhoneInput } from '../PhoneInput';

const noop = () => {};

describe('<PhoneInput />', () => {
  it('shows the placeholder and default dial code', async () => {
    await render(
      <PhoneInput value="" onChange={noop} onBlur={noop} onCountryPress={noop} />,
    );
    expect(screen.getByPlaceholderText('Mobile number')).toBeTruthy();
    expect(screen.getByText('+91')).toBeTruthy();
  });

  it('strips non-numeric characters', async () => {
    const onChange = jest.fn();
    await render(
      <PhoneInput value="" onChange={onChange} onBlur={noop} onCountryPress={noop} />,
    );
    fireEvent.changeText(screen.getByPlaceholderText('Mobile number'), '98ab76-543210');
    expect(onChange).toHaveBeenCalledWith('9876543210');
  });

  it('caps input at 10 digits', async () => {
    const onChange = jest.fn();
    await render(
      <PhoneInput value="" onChange={onChange} onBlur={noop} onCountryPress={noop} />,
    );
    fireEvent.changeText(screen.getByPlaceholderText('Mobile number'), '12345678901234');
    expect(onChange).toHaveBeenCalledWith('1234567890');
  });

  it('displays raw digits grouped as 5 + 5 for readback', async () => {
    await render(
      <PhoneInput value="9876543210" onChange={noop} onBlur={noop} onCountryPress={noop} />,
    );
    expect(screen.getByTestId('phone-input').props.value).toBe('98765 43210');
  });

  it('does not group fewer than 6 digits', async () => {
    await render(
      <PhoneInput value="98765" onChange={noop} onBlur={noop} onCountryPress={noop} />,
    );
    expect(screen.getByTestId('phone-input').props.value).toBe('98765');
  });

  it('invokes onCountryPress when the country selector is tapped', async () => {
    const onCountryPress = jest.fn();
    await render(
      <PhoneInput value="" onChange={noop} onBlur={noop} onCountryPress={onCountryPress} />,
    );
    fireEvent.press(screen.getByLabelText('Country code +91'));
    expect(onCountryPress).toHaveBeenCalledTimes(1);
  });
});
