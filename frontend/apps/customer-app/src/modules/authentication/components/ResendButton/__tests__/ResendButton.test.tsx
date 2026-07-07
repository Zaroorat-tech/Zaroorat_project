import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ResendButton } from '../ResendButton';

describe('<ResendButton />', () => {
  it('shows the countdown while locked and blocks presses', async () => {
    const onPress = jest.fn();
    await render(<ResendButton canResend={false} seconds={25} onPress={onPress} />);
    expect(screen.getByText('Resend code in 0:25')).toBeTruthy();
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('pads single-digit seconds', async () => {
    await render(<ResendButton canResend={false} seconds={5} onPress={jest.fn()} />);
    expect(screen.getByText('Resend code in 0:05')).toBeTruthy();
  });

  it('becomes tappable at 0:00', async () => {
    const onPress = jest.fn();
    await render(<ResendButton canResend seconds={0} onPress={onPress} />);
    fireEvent.press(screen.getByText('Resend code'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows a sending state and blocks presses while loading', async () => {
    const onPress = jest.fn();
    await render(<ResendButton canResend loading seconds={0} onPress={onPress} />);
    expect(screen.getByText('Sending…')).toBeTruthy();
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
