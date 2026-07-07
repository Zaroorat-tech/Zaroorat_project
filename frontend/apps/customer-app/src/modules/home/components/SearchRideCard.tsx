import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../../core/theme/colors';
import { Routes } from '../../../core/constants/routes';

/** "Where to?" bottom card — main action on the home screen. */
export function SearchRideCard() {
  const router = useRouter();

  return (
    <View style={styles.card}>
      <Text style={styles.greeting}>Where to?</Text>
      <TouchableOpacity
        style={styles.searchBar}
        onPress={() => router.push(Routes.MODAL.SEARCH_LOCATION as any)}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Search for a destination"
      >
        <View style={styles.searchDot} />
        <Text style={styles.placeholder}>Search for a destination</Text>
        <View style={styles.micIcon}>
          <Text style={{ fontSize: 16 }}>🎤</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 18,
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 12,
    gap: 12,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text.primary,
    letterSpacing: -0.3,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface.light,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
    gap: 12,
  },
  searchDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.brand.primary,
  },
  placeholder: {
    flex: 1,
    fontSize: 15,
    color: Colors.text.tertiary,
  },
  micIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${Colors.brand.primary}12`,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
