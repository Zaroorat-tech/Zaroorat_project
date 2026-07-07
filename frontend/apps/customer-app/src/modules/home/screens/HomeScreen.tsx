import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInRight,
  SlideInDown,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Colors } from '../../../core/theme/colors';
import { SearchRideCard } from '../components/SearchRideCard';
import { ServiceGrid } from '../components/ServiceGrid';
import { SavedPlaces } from '../components/SavedPlaces';
import { RecentTrips } from '../components/RecentTrips';
import { PromotionBanner } from '../components/PromotionBanner';
import { FloatingLocationButton } from '../components/FloatingLocationButton';
import { Routes } from '../../../core/constants/routes';

const { height } = Dimensions.get('window');
const MAP_HEIGHT = height * 0.42;

// ─── Mock Map Placeholder ────────────────────────────────────────────────────

function MapPlaceholder() {
  return (
    <View style={[styles.map, { height: MAP_HEIGHT }]}>
      {/* Base map color */}
      <View style={StyleSheet.absoluteFill}>
        <LinearGradient
          colors={['#E8EAF0', '#F0F2F5', '#E4E6EE']}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Horizontal road lines */}
      {[0.2, 0.45, 0.7, 0.88].map((pct, i) => (
        <View
          key={`h${i}`}
          style={[
            styles.road,
            {
              top: MAP_HEIGHT * pct,
              height: i % 2 === 0 ? 3 : 6,
              opacity: i % 2 === 0 ? 0.4 : 0.65,
            },
          ]}
        />
      ))}

      {/* Vertical road lines */}
      {[0.15, 0.4, 0.65, 0.85].map((pct, i) => (
        <View
          key={`v${i}`}
          style={[
            styles.roadV,
            {
              left: `${pct * 100}%` as any,
              width: i % 2 === 0 ? 4 : 7,
              opacity: i % 2 === 0 ? 0.5 : 0.7,
            },
          ]}
        />
      ))}

      {/* Green area */}
      <View style={styles.greenPatch} />

      {/* Water strip */}
      <View style={styles.waterStrip} />

      {/* Center pin */}
      <View style={styles.centerPin}>
        <View style={styles.pinPulse} />
        <View style={styles.pinHead}>
          <View style={styles.pinInner} />
        </View>
        <View style={styles.pinNeedle} />
      </View>

      {/* Floating location button */}
      <FloatingLocationButton />
    </View>
  );
}

// ─── Top Bar ─────────────────────────────────────────────────────────────────

function TopBar() {
  const router = useRouter();
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <View style={styles.topBar}>
      <View style={styles.topBarLeft}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>Z</Text>
        </View>
        <View>
          <Text style={styles.greetText}>{greeting} 👋</Text>
          <Text style={styles.nameText}>Welcome back!</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.notifBtn} accessibilityLabel="Notifications">
        <Text style={{ fontSize: 22 }}>🔔</Text>
        {/* Notification badge */}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>2</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

// ─── HomeScreen ───────────────────────────────────────────────────────────────

export function HomeScreen() {
  return (
    <View style={styles.root}>
      {/* Map area sits behind everything */}
      <MapPlaceholder />

      {/* Floating top bar over the map */}
      <Animated.View
        entering={FadeInDown.duration(500)}
        style={styles.topBarContainer}
      >
        <SafeAreaView edges={['top']}>
          <TopBar />
        </SafeAreaView>
      </Animated.View>

      {/* Bottom sheet — slides up over the map */}
      <Animated.View entering={SlideInDown.duration(600).delay(200)} style={styles.bottomSheet}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Handle */}
          <View style={styles.handle} />

          {/* Search card */}
          <Animated.View entering={FadeInDown.duration(500).delay(300)}>
            <View style={{ paddingHorizontal: 20 }}>
              <SearchRideCard />
            </View>
          </Animated.View>

          {/* Services */}
          <Animated.View entering={FadeInDown.duration(500).delay(400)}>
            <ServiceGrid />
          </Animated.View>

          {/* Saved places */}
          <Animated.View entering={FadeInDown.duration(500).delay(500)}>
            <SavedPlaces />
          </Animated.View>

          {/* Recent trips */}
          <Animated.View entering={FadeInDown.duration(500).delay(600)}>
            <RecentTrips />
          </Animated.View>

          {/* Promotions */}
          <Animated.View entering={FadeInDown.duration(500).delay(700)}>
            <PromotionBanner />
          </Animated.View>

          {/* Bottom pad for tab bar */}
          <View style={{ height: 24 }} />
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.surface.light },

  // ── Map ────────────────────────────────────────────────────────────────────
  map: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  road: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
  },
  roadV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: Colors.white,
  },
  greenPatch: {
    position: 'absolute',
    top: '30%',
    left: '10%',
    width: '25%',
    height: '20%',
    backgroundColor: '#C8E6C9',
    borderRadius: 12,
    opacity: 0.6,
  },
  waterStrip: {
    position: 'absolute',
    bottom: '15%',
    left: 0,
    right: '30%',
    height: 8,
    backgroundColor: '#B3D9FF',
    opacity: 0.7,
  },
  centerPin: {
    position: 'absolute',
    top: '40%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -50 }],
    alignItems: 'center',
  },
  pinPulse: {
    position: 'absolute',
    top: 6,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: `${Colors.brand.primary}20`,
    borderWidth: 1,
    borderColor: `${Colors.brand.primary}40`,
  },
  pinHead: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  pinInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.white,
  },
  pinNeedle: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: Colors.brand.primary,
    marginTop: -2,
  },

  // ── Top bar ────────────────────────────────────────────────────────────────
  topBarContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  topBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '700', color: Colors.white },
  greetText: { fontSize: 12, color: Colors.text.secondary, fontWeight: '500' },
  nameText: { fontSize: 15, color: Colors.text.primary, fontWeight: '700' },
  notifBtn: { position: 'relative', padding: 4 },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.white,
  },
  badgeText: { fontSize: 10, fontWeight: '700', color: Colors.white },

  // ── Bottom sheet ───────────────────────────────────────────────────────────
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface.light,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: height * 0.70,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
  scroll: { gap: 20, paddingTop: 8, paddingBottom: 12 },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border.DEFAULT,
    alignSelf: 'center',
    marginVertical: 10,
  },
});
