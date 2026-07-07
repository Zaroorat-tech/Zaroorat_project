import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button } from '../../../shared/ui';
import { theme } from '../../../core/theme';

interface Props {
  onPress: () => void;
  onSkip: () => void;
  loading?: boolean;
}

export function EnableLocationButton({ onPress, onSkip, loading }: Props) {
  return (
    <View style={styles.container}>
      <Button
        title="Allow Location"
        onPress={onPress}
        loading={loading}
        disabled={loading}
        size="large"
        style={styles.primaryBtn}
        textStyle={{ color: theme.colors.brand.primary }}
      />
      <Button
        title="Not now"
        onPress={onSkip}
        disabled={loading}
        variant="ghost"
        textStyle={{ color: theme.colors.white }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: theme.spacing.m,
  },
  primaryBtn: {
    backgroundColor: theme.colors.white,
  },
});
