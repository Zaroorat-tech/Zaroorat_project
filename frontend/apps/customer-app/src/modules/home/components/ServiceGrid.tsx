import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors } from '../../../core/theme/colors';
import { MOCK_SERVICES, type ServiceItem } from '../api/mock/fixtures/home.fixtures';

function ServiceTile({ item }: { item: ServiceItem }) {
  return (
    <TouchableOpacity style={styles.tile} activeOpacity={0.75}>
      <View style={styles.iconBox}>
        <Text style={styles.icon}>{item.icon}</Text>
      </View>
      {item.badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.badge}</Text>
        </View>
      ) : null}
      <Text style={styles.label}>{item.label}</Text>
    </TouchableOpacity>
  );
}

/** Horizontal scrollable grid of ride service categories. */
export function ServiceGrid() {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Our Services</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {MOCK_SERVICES.map((s) => (
          <ServiceTile key={s.id} item={s} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text.primary,
    paddingHorizontal: 20,
  },
  row: { paddingHorizontal: 20, gap: 10 },
  tile: { alignItems: 'center', gap: 6 },
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: Colors.surface.light,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 28 },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.brand.accent,
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 9, fontWeight: '700', color: Colors.white },
  label: { fontSize: 12, fontWeight: '600', color: Colors.text.primary },
});
