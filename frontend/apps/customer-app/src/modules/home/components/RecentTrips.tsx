import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors } from '../../../core/theme/colors';
import { MOCK_RECENT_TRIPS, type RecentTrip } from '../api/mock/fixtures/home.fixtures';

function TripCard({ trip }: { trip: RecentTrip }) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.75}>
      <View style={styles.iconBox}>
        <Text style={styles.cardIcon}>📍</Text>
      </View>
      <View style={styles.details}>
        <Text style={styles.dest} numberOfLines={1}>{trip.destination}</Text>
        <Text style={styles.meta}>{trip.serviceType} · {trip.date}</Text>
      </View>
      <View style={styles.fareBox}>
        <Text style={styles.fare}>{trip.fare}</Text>
        <Text style={styles.repeat}>↻</Text>
      </View>
    </TouchableOpacity>
  );
}

export function RecentTrips() {
  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Recent Trips</Text>
        <TouchableOpacity>
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {MOCK_RECENT_TRIPS.map((t) => (
          <TripCard key={t.id} trip={t} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: { fontSize: 16, fontWeight: '700', color: Colors.text.primary },
  seeAll: { fontSize: 13, color: Colors.brand.primary, fontWeight: '600' },
  scroll: { paddingHorizontal: 20, gap: 10 },
  card: {
    width: 200,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border.light,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${Colors.brand.primary}10`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIcon: { fontSize: 16 },
  details: { flex: 1 },
  dest: { fontSize: 13, fontWeight: '600', color: Colors.text.primary },
  meta: { fontSize: 11, color: Colors.text.secondary, marginTop: 3 },
  fareBox: { alignItems: 'flex-end', gap: 2 },
  fare: { fontSize: 13, fontWeight: '700', color: Colors.brand.primary },
  repeat: { fontSize: 16, color: Colors.brand.accent },
});
