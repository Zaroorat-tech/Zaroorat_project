import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { theme } from '../../../core/theme';

export function FullScreenLoader() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={theme.colors.brand.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.surface.light,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: theme.zIndex.overlay,
  },
});
