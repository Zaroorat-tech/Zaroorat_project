import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../../core/theme/colors';
import { MOCK_SAVED_PLACES, type SavedPlace } from '../api/mock/fixtures/home.fixtures';
import { Routes } from '../../../core/constants/routes';

function PlaceRow({ place }: { place: SavedPlace }) {
  const router = useRouter();
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => router.push(Routes.MODAL.SEARCH_LOCATION as any)}
      activeOpacity={0.7}
    >
      <View style={styles.iconWrap}>
        <Text style={styles.icon}>{place.icon}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.label}>{place.label}</Text>
        <Text style={styles.address} numberOfLines={1}>{place.address}</Text>
      </View>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

export function SavedPlaces() {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Saved Places</Text>
      <View style={styles.card}>
        {MOCK_SAVED_PLACES.map((p, i) => (
          <View key={p.id}>
            <PlaceRow place={p} />
            {i < MOCK_SAVED_PLACES.length - 1 && <View style={styles.separator} />}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10, paddingHorizontal: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text.primary },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.brand.primary}10`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 18 },
  info: { flex: 1 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text.primary },
  address: { fontSize: 12, color: Colors.text.secondary, marginTop: 2 },
  arrow: { fontSize: 20, color: Colors.text.tertiary },
  separator: { height: 1, backgroundColor: Colors.border.light, marginHorizontal: 14 },
});
