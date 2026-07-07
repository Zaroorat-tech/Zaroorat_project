import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { Colors } from '../../../core/theme/colors';

/**
 * Animated location pin illustration.
 * A pulsing pin mark with ripple rings — no external assets needed.
 */
export function LocationIllustration() {
  const pinBounce = useSharedValue(0);
  const ring1 = useSharedValue(0);
  const ring2 = useSharedValue(0);

  useEffect(() => {
    // Pin gentle bounce
    pinBounce.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 600, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 600, easing: Easing.in(Easing.quad) }),
      ),
      -1,
      false,
    );

    // Concentric ripples
    ring1.value = withRepeat(
      withTiming(1, { duration: 2000, easing: Easing.out(Easing.exp) }),
      -1,
      false,
    );
    setTimeout(() => {
      ring2.value = withRepeat(
        withTiming(1, { duration: 2000, easing: Easing.out(Easing.exp) }),
        -1,
        false,
      );
    }, 1000);
  }, [pinBounce, ring1, ring2]);

  const pinStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pinBounce.value }],
  }));

  const ring1Style = useAnimatedStyle(() => ({
    opacity: 1 - ring1.value,
    transform: [{ scale: 1 + ring1.value * 2 }],
  }));

  const ring2Style = useAnimatedStyle(() => ({
    opacity: 1 - ring2.value,
    transform: [{ scale: 1 + ring2.value * 2 }],
  }));

  return (
    <View style={styles.container}>
      {/* Map background placeholder */}
      <View style={styles.mapBg}>
        {/* Grid lines */}
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={`h${i}`} style={[styles.gridLine, { top: `${i * 25}%` as any }]} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={`v${i}`} style={[styles.gridLineV, { left: `${i * 25}%` as any }]} />
        ))}
      </View>

      {/* Ripple rings */}
      <View style={styles.rippleContainer}>
        <Animated.View style={[styles.ring, ring2Style]} />
        <Animated.View style={[styles.ring, ring1Style]} />

        {/* Pin shadow dot */}
        <View style={styles.pinShadow} />

        {/* Animated pin */}
        <Animated.View style={[styles.pin, pinStyle]}>
          <View style={styles.pinHead}>
            <View style={styles.pinInner} />
          </View>
          <View style={styles.pinTail} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 240,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.map.background,
    borderRadius: 24,
    overflow: 'hidden',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.map.gridLine,
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: Colors.map.gridLine,
  },
  rippleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: Colors.brand.primary,
    opacity: 0.4,
  },
  pinShadow: {
    width: 16,
    height: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(31,43,109,0.2)',
    marginTop: 52,
  },
  pin: {
    position: 'absolute',
    alignItems: 'center',
    bottom: 10,
  },
  pinHead: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 10,
  },
  pinInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.white,
  },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 16,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: Colors.brand.primary,
    marginTop: -2,
  },
});
