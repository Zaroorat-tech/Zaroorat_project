import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/core/theme/colors';

export default function LocationPickerModal() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Pick a location</Text>
        <TouchableOpacity style={styles.confirmBtn}>
          <Text style={styles.confirmText}>Confirm</Text>
        </TouchableOpacity>
      </View>

      {/* Map placeholder */}
      <View style={styles.mapWrap}>
        <LinearGradient
          colors={['#E8EAF0', '#F0F2F5']}
          style={StyleSheet.absoluteFill}
        />
        {/* Grid */}
        {[0.2, 0.4, 0.6, 0.8].map((p, i) => (
          <View key={`h${i}`} style={[styles.grid, { top: `${p * 100}%` as any }]} />
        ))}

        {/* Center crosshair pin */}
        <View style={styles.crosshair}>
          <View style={styles.crossV} />
          <View style={styles.crossH} />
          <View style={styles.pinHead}>
            <View style={styles.pinInner} />
          </View>
          <View style={styles.pinShadow} />
        </View>
      </View>

      {/* Address card */}
      <View style={styles.addressCard}>
        <Text style={styles.addressLabel}>📍 Dropping here</Text>
        <Text style={styles.addressText}>Drag map to change location</Text>
        <TouchableOpacity
          style={styles.confirmLargeBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.confirmLargeText}>Confirm this location</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
    justifyContent: 'space-between',
  },
  closeBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  closeIcon: { fontSize: 18, color: Colors.text.secondary },
  title: { fontSize: 17, fontWeight: '700', color: Colors.text.primary },
  confirmBtn: {
    backgroundColor: Colors.brand.primary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  confirmText: { fontSize: 13, fontWeight: '700', color: Colors.white },

  mapWrap: { flex: 1, position: 'relative', overflow: 'hidden' },
  grid: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.map.gridLine,
  },
  crosshair: { position: 'absolute', top: '50%', left: '50%', alignItems: 'center' },
  crossV: {
    position: 'absolute',
    width: 2,
    height: 40,
    backgroundColor: Colors.brand.primary,
    top: -56,
    opacity: 0.6,
  },
  crossH: {
    position: 'absolute',
    height: 2,
    width: 40,
    backgroundColor: Colors.brand.primary,
    left: -20,
    top: -20,
    opacity: 0.6,
  },
  pinHead: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -19 }, { translateY: -54 }],
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  pinInner: { width: 14, height: 14, borderRadius: 7, backgroundColor: Colors.white },
  pinShadow: {
    width: 20,
    height: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(31,43,109,0.15)',
    transform: [{ translateX: -10 }, { translateY: -34 }],
  },

  addressCard: {
    backgroundColor: Colors.white,
    padding: 20,
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  addressLabel: { fontSize: 13, color: Colors.text.secondary, fontWeight: '500' },
  addressText: { fontSize: 16, fontWeight: '600', color: Colors.text.primary },
  confirmLargeBtn: {
    marginTop: 12,
    backgroundColor: Colors.brand.accent,
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.brand.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  confirmLargeText: { fontSize: 16, fontWeight: '700', color: Colors.white },
});
