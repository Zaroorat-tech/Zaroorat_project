import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { CountryPicker } from '../CountryPicker';
import { useAuthStore } from '../../../store/auth.store';
import { DEFAULT_COUNTRY } from '../../../../../core/constants/country';

afterEach(() => {
  useAuthStore.setState({ selectedCountry: DEFAULT_COUNTRY });
});

describe('<CountryPicker />', () => {
  it('lists the supported countries when visible', async () => {
    await render(<CountryPicker visible onClose={jest.fn()} />);
    expect(screen.getByText('Select Country')).toBeTruthy();
    expect(screen.getByText('India')).toBeTruthy();
    expect(screen.getByText('United States')).toBeTruthy();
  });

  it('selecting a country updates the store and closes', async () => {
    const onClose = jest.fn();
    await render(<CountryPicker visible onClose={onClose} />);
    fireEvent.press(screen.getByText('United States'));
    expect(useAuthStore.getState().selectedCountry.dialCode).toBe('+1');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes via the Close button', async () => {
    const onClose = jest.fn();
    await render(<CountryPicker visible onClose={onClose} />);
    fireEvent.press(screen.getByText('Close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
