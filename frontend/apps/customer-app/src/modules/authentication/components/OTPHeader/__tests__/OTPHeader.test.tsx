import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { OTPHeader } from '../OTPHeader';

describe('<OTPHeader />', () => {
  it('renders the title and destination number', async () => {
    await render(
      <OTPHeader phone="6005774525" dialCode="+91" onChangeNumber={jest.fn()} />,
    );
    expect(screen.getByText('Enter verification code')).toBeTruthy();
    expect(screen.getByText('+91 6005774525')).toBeTruthy();
  });

  it('invokes onChangeNumber when "Change" is tapped', async () => {
    const onChangeNumber = jest.fn();
    await render(
      <OTPHeader phone="6005774525" dialCode="+91" onChangeNumber={onChangeNumber} />,
    );
    fireEvent.press(screen.getByText('Change'));
    expect(onChangeNumber).toHaveBeenCalledTimes(1);
  });
});
