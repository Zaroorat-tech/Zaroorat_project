import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ContinueButton } from '../ContinueButton';

describe('<ContinueButton />', () => {
  it('renders its label', async () => {
    await render(<ContinueButton onPress={jest.fn()} active label="Verify" />);
    expect(screen.getByText('Verify')).toBeTruthy();
  });

  it('fires onPress when active', async () => {
    const onPress = jest.fn();
    await render(<ContinueButton onPress={onPress} active label="Continue" />);
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire onPress when inactive (disabled)', async () => {
    const onPress = jest.fn();
    await render(<ContinueButton onPress={onPress} active={false} label="Continue" />);
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('is marked disabled for accessibility when inactive', async () => {
    await render(<ContinueButton onPress={jest.fn()} active={false} label="Continue" />);
    expect(screen.getByRole('button').props.accessibilityState).toMatchObject({ disabled: true });
  });

  it('shows a spinner and blocks presses while loading', async () => {
    const onPress = jest.fn();
    await render(<ContinueButton onPress={onPress} active loading label="Continue" />);
    expect(screen.queryByText('Continue')).toBeNull();
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
