import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { theme } from '../../../core/theme';
import { LocationIllustration } from '../components/LocationIllustration';
import { EnableLocationButton } from '../components/EnableLocationButton';
import { useLocationPermission } from '../hooks/useLocationPermission';
import { Text } from '../../../shared/ui';

const BENEFITS = [
  { icon: '⚡', text: 'Faster driver matching near you' },
  { icon: '💰', text: 'Accurate fare estimates upfront' },
  { icon: '🗺️', text: 'Real-time trip tracking on map' },
];

export function LocationPermissionScreen() {
  const { status, requestAndProceed, skip } = useLocationPermission();
  const loading = status === 'loading';

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient
        colors={[theme.colors.brand.primary, theme.colors.brand.secondary, theme.colors.brand.primary]}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Illustration */}
        <Animated.View entering={FadeInDown.duration(600).delay(100)} style={styles.illuWrap}>
          <LocationIllustration />
        </Animated.View>

        {/* Text content */}
        <Animated.View entering={FadeInUp.duration(600).delay(300)} style={styles.textBlock}>
          <Text variant="heading2" color="inverse" align="center">Know where you are</Text>
          <Text variant="body" color="inverse" align="center" style={styles.subheading}>
            Zaroorat uses your location to show nearby drivers and set your pickup point precisely.
          </Text>
        </Animated.View>

        {/* Benefits list */}
        <Animated.View entering={FadeInUp.duration(600).delay(500)} style={styles.benefits}>
          {BENEFITS.map((b, i) => (
            <View key={i} style={styles.benefitRow}>
              <View style={styles.benefitIcon}>
                <Text variant="heading3">{b.icon}</Text>
              </View>
              <Text variant="bodySmall" color="inverse" weight="medium" style={styles.benefitText}>
                {b.text}
              </Text>
            </View>
          ))}
        </Animated.View>

        {/* CTA */}
        <Animated.View entering={FadeInUp.duration(600).delay(700)} style={styles.ctaWrap}>
          <EnableLocationButton
            onPress={requestAndProceed}
            onSkip={skip}
            loading={loading}
          />
        </Animated.View>

        {/* Privacy note */}
        <Animated.View entering={FadeInUp.duration(600).delay(900)}>
          <Text variant="caption" color="inverse" align="center" style={styles.privacyNote}>
            🔒 Your location is only shared with drivers during a trip
          </Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.xl,
    paddingBottom: theme.spacing.xxl,
    alignItems: 'center',
  },

  illuWrap: {
    marginTop: theme.spacing.xxl,
    marginBottom: theme.spacing.xl,
    alignItems: 'center',
  },

  textBlock: { alignItems: 'center', marginBottom: theme.spacing.xl, gap: theme.spacing.s },
  subheading: {
    opacity: 0.72,
  },

  benefits: {
    width: '100%',
    gap: theme.spacing.m,
    marginBottom: theme.spacing.xxl,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.m,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: theme.radius.m,
    padding: theme.spacing.m,
  },
  benefitIcon: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.xxl,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitText: {
    flex: 1,
  },

  ctaWrap: { width: '100%', marginBottom: theme.spacing.l },

  privacyNote: {
    opacity: 0.5,
  },
});
