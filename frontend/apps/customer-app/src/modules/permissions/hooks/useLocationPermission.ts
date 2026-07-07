import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { locationService } from '../services/location.service';
import { Routes } from '../../../core/constants/routes';

export type PermissionStatus = 'idle' | 'loading' | 'granted' | 'denied';

export function useLocationPermission() {
  const router = useRouter();
  const [status, setStatus] = useState<PermissionStatus>('idle');

  const requestAndProceed = useCallback(async () => {
    setStatus('loading');
    try {
      const result = await locationService.requestPermission();
      // Always mark completed, regardless of grant/deny — Rapido pattern
      await locationService.markPermissionCompleted();
      setStatus(result === 'granted' ? 'granted' : 'denied');
    } catch {
      await locationService.markPermissionCompleted();
      setStatus('denied');
    } finally {
      // Navigate to Home in all cases after a short delay so user sees the result
      setTimeout(() => router.replace(Routes.TABS.HOME as any), 400);
    }
  }, [router]);

  const skip = useCallback(async () => {
    // Skipping still marks the flag — user won't see this screen again
    await locationService.markPermissionCompleted();
    router.replace(Routes.TABS.HOME as any);
  }, [router]);

  return { status, requestAndProceed, skip };
}
