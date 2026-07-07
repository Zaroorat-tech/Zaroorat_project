import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import * as WebBrowser from 'expo-web-browser';
import { Terms } from '../Terms';

describe('<Terms />', () => {
  it('renders both links', async () => {
    await render(<Terms />);
    expect(screen.getByText('Terms & Conditions')).toBeTruthy();
    expect(screen.getByText('Privacy Policy')).toBeTruthy();
  });

  it('opens the Terms URL', async () => {
    await render(<Terms />);
    fireEvent.press(screen.getByText('Terms & Conditions'));
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith('https://zaroorat.com/terms');
  });

  it('opens the Privacy URL', async () => {
    await render(<Terms />);
    fireEvent.press(screen.getByText('Privacy Policy'));
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith('https://zaroorat.com/privacy');
  });
});
