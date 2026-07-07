import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Colors } from '../../../core/theme/colors';

type FloatingLocationButtonProps = {
  onPress?: () => void;
};

/** Floating "My Location" button that appears over the map. */
export function FloatingLocationButton({ onPress }: FloatingLocationButtonProps) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.wrap, animStyle]}>
      <TouchableOpacity
        style={styles.btn}
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.9, { damping: 20 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 20 }); }}
        activeOpacity={1}
        accessibilityLabel="Center map on my location"
        accessibilityRole="button"
      >
        <Text style={styles.icon}>📍</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    bottom: 16,
    right: 16,
  },
  btn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  icon: { fontSize: 22 },
});
