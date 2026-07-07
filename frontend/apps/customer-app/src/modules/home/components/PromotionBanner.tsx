import { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../../core/theme/colors';
import { MOCK_PROMOTIONS } from '../api/mock/fixtures/home.fixtures';

const { width } = Dimensions.get('window');
const CARD_W = width - 40;
const AUTO_SCROLL_MS = 4000;

export function PromotionBanner() {
  const [active, setActive] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % MOCK_PROMOTIONS.length;
        scrollRef.current?.scrollTo({ x: next * CARD_W, animated: true });
        return next;
      });
    }, AUTO_SCROLL_MS);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Offers for you</Text>
        <TouchableOpacity>
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => {
          const page = Math.round(e.nativeEvent.contentOffset.x / CARD_W);
          setActive(page);
        }}
        contentContainerStyle={styles.scroll}
      >
        {MOCK_PROMOTIONS.map((p) => (
          <TouchableOpacity key={p.id} activeOpacity={0.9}>
            <LinearGradient
              colors={p.gradient as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.card}
            >
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{p.title}</Text>
                <Text style={styles.cardSub}>{p.subtitle}</Text>
                {p.code ? (
                  <View style={styles.codeBadge}>
                    <Text style={styles.codeText}>{p.code}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.cardEmoji}>🎉</Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Dots */}
      <View style={styles.dots}>
        {MOCK_PROMOTIONS.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === active && styles.dotActive]}
          />
        ))}
      </View>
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
  scroll: { paddingHorizontal: 20, gap: 12 },
  card: {
    width: CARD_W - 10,
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 100,
  },
  cardContent: { flex: 1, gap: 4 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: Colors.white, lineHeight: 22 },
  cardSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
  codeBadge: {
    marginTop: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  codeText: { fontSize: 11, fontWeight: '700', color: Colors.white, letterSpacing: 1 },
  cardEmoji: { fontSize: 36, opacity: 0.8 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 4 },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.border.strong,
  },
  dotActive: {
    width: 20,
    backgroundColor: Colors.brand.primary,
  },
});
