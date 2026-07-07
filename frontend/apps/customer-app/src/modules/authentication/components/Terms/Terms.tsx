import React from 'react';
import { View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { Text } from '../../../../shared/ui';

const TERMS_URL = 'https://zaroorat.com/terms';
const PRIVACY_URL = 'https://zaroorat.com/privacy';

export function Terms() {
  const open = (url: string) => {
    WebBrowser.openBrowserAsync(url).catch(() => {});
  };

  return (
    <View className="w-full mt-6 px-2">
      <Text variant="caption" color="secondary" align="center">
        By continuing, you confirm that you are 18 years of age and agree to the{' '}
        <Text
          variant="caption"
          color="brand"
          weight="bold"
          onPress={() => open(TERMS_URL)}
          suppressHighlighting
        >
          Terms &amp; Conditions
        </Text>{' '}
        and{' '}
        <Text
          variant="caption"
          color="brand"
          weight="bold"
          onPress={() => open(PRIVACY_URL)}
          suppressHighlighting
        >
          Privacy Policy
        </Text>
      </Text>
    </View>
  );
}
