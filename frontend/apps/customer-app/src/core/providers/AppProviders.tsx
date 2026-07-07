import React, { ReactNode } from 'react';
import { ThemeProvider } from './ThemeProvider';
import { QueryProvider } from './QueryProvider';
import { ErrorBoundary } from '../errors';

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Global provider wrapper.
 * Add all global context providers here (Theme, Query, Redux/Zustand if context-based, Toast, etc.)
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryProvider>
          {children}
        </QueryProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
