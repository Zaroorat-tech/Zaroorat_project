import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { PhoneInput } from '../PhoneInput';

const noop = () => {};

describe('<PhoneInput />', () => {
  it('shows the placeholder and default dial code', async () => {
    await render(
      <PhoneInput value="" onChange={noop} onBlur={noop} onCountryPress={noop} />,
    );
    expect(screen.getByPlaceholderText('Enter mobile number')).toBeTruthy();
    expect(screen.getByText('+91')).toBeTruthy();
  });

  it('strips non-numeric characters', async () => {
    const onChange = jest.fn();
    await render(
      <PhoneInput value="" onChange={onChange} onBlur={noop} onCountryPress={noop} />,
    );
    fireEvent.changeText(screen.getByPlaceholderText('Enter mobile number'), '98ab76-543210');
    expect(onChange).toHaveBeenCalledWith('9876543210');
  });

  it('caps input at 10 digits', async () => {
    const onChange = jest.fn();
    await render(
      <PhoneInput value="" onChange={onChange} onBlur={noop} onCountryPress={noop} />,
    );
    fireEvent.changeText(screen.getByPlaceholderText('Enter mobile number'), '12345678901234');
    expect(onChange).toHaveBeenCalledWith('1234567890');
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
