import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Extrapolation,
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

const PRIMARY = '#1F2B6D';
const SECONDARY = '#FFFFFF';
const GRADIENT = [PRIMARY, PRIMARY, PRIMARY] as const;
const LOGO = require('../../../assets/intro/zaroorat-infinity.png');
const RATIO = 932 / 536;
const FONT = 'Goodly-Semibold';

const D = 4200;
const TOTAL = 5350; // full clock: leaves a beat after the last letter before onDone
// Letters reveal one at a time: Z a r → [infinity lands] → r a t
const CHARS = ['Z', 'a', 'r', 'r', 'a', 't'] as const;
const REVEAL = [3705, 3870, 4035, 4365, 4530, 4695] as const;
const MAX_HOLD_MS = 9000; // absolute safety: never trap the user on the intro

type Geom = { bs: number; tx: number; ty: number; ready: number };

type Props = {
  /** Called exactly once when the intro finishes (or the safety timeout fires). */
  onDone: () => void;
};

/**
 * Native (Reanimated) Zaroorat logo intro. The infinity mark flies in vertical and
 * full-screen, rotates to horizontal, then shrinks into the "oo" of the wordmark while
 * the six letters reveal around it. Calls `onDone` when it completes.
 */
export function LogoIntro({ onDone }: Props) {
  const { width, height } = useWindowDimensions();
  const FONT_SIZE = Math.max(38, Math.min(64, Math.round(width * 0.12)));
  const SLOT_W = FONT_SIZE * 1.12; // reserved gap the infinity settles into (the "oo")
  const FLYER_H = SLOT_W / RATIO;

  const [fontLoaded, fontError] = useFonts({ [FONT]: require('../../../assets/fonts/Goodly-Semibold.otf') });
  const ready = fontLoaded || !!fontError;

  // Absolute box for the infinity's *resting* position (over the slot); it transforms out to
  // full-screen and back from here, so an identity transform == final "oo".
  const [slotBox, setSlotBox] = useState({ left: 0, top: 0 });

  const clock = useSharedValue(0);
  const geom = useSharedValue<Geom>({ bs: 1, tx: 0, ty: 0, ready: 0 });

  const rootRef = useRef<View>(null);
  const slotRef = useRef<View>(null);
  const started = useRef(false);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    SplashScreen.hideAsync().catch(() => { });
    onDoneRef.current();
  }, []);

  // Measure where the slot lands, derive the full-screen "big" transform, then start.
  const onSlotLayout = useCallback(
    (_e: LayoutChangeEvent) => {
      if (started.current) return;
      const root = rootRef.current;
      const slot = slotRef.current;
      if (!root || !slot) return;

      root.measureInWindow((rx, ry) => {
        slot.measureInWindow((sx, sy, sw, sh) => {
          const cx = sx - rx + sw / 2;
          const cy = sy - ry + sh / 2;
          const bigW = Math.min(width * 0.9, 1200, height * 0.8);

          setSlotBox({ left: cx - SLOT_W / 2, top: cy - FLYER_H / 2 });
          geom.value = { bs: bigW / SLOT_W, tx: width / 2 - cx, ty: height * 0.46 - cy, ready: 1 };

          if (started.current) return;
          started.current = true;
          SplashScreen.hideAsync().catch(() => { }); // native splash → animated intro handoff
          clock.value = withTiming(TOTAL, { duration: TOTAL, easing: Easing.linear }, (done) => {
            'worklet';
            if (done) runOnJS(finish)();
          });
        });
      });
    },
    [width, height, SLOT_W, FLYER_H, clock, geom, finish],
  );

  // Absolute safety net (font never loads, layout never fires, etc.).
  useEffect(() => {
    const t = setTimeout(finish, MAX_HOLD_MS);
    return () => clearTimeout(t);
  }, [finish]);

  const flyerStyle = useAnimatedStyle(() => {
    'worklet';
    const g = geom.value;
    if (!g.ready) return { opacity: 0 };
    const t = clock.value;
    const c = Extrapolation.CLAMP;
    return {
      opacity: interpolate(t, [0, 0.14 * D], [0, 1], c),
      transform: [
        { translateX: interpolate(t, [0, 0.74 * D, D], [g.tx, g.tx, 0], c) },
        { translateY: interpolate(t, [0, 0.14 * D, 0.74 * D, D], [g.ty - 26, g.ty, g.ty, 0], c) },
        { scale: interpolate(t, [0, 0.14 * D, 0.74 * D, D], [g.bs * 0.9, g.bs, g.bs, 1], c) },
        { rotate: `${interpolate(t, [0, 0.34 * D, 0.56 * D, D], [90, 90, 0, 0], c)}deg` },
      ],
    };
  });

  return (
    <View ref={rootRef} style={styles.root} pointerEvents="none">
      <LinearGradient
        colors={GRADIENT}
        locations={[0, 0.55, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {ready && (
        <>
          <Animated.Image
            source={LOGO}
            resizeMode="contain"
            style={[
              styles.flyer,
              { left: slotBox.left, top: slotBox.top, width: SLOT_W, height: FLYER_H },
              flyerStyle,
            ]}
          />

          <View style={styles.center} pointerEvents="none">
            <View style={styles.row}>
              <Char clock={clock} reveal={REVEAL[0]} size={FONT_SIZE}>{CHARS[0]}</Char>
              <Char clock={clock} reveal={REVEAL[1]} size={FONT_SIZE}>{CHARS[1]}</Char>
              <Char clock={clock} reveal={REVEAL[2]} size={FONT_SIZE}>{CHARS[2]}</Char>
              <View ref={slotRef} onLayout={onSlotLayout} style={{ width: SLOT_W, height: FONT_SIZE }} />
              <Char clock={clock} reveal={REVEAL[3]} size={FONT_SIZE}>{CHARS[3]}</Char>
              <Char clock={clock} reveal={REVEAL[4]} size={FONT_SIZE}>{CHARS[4]}</Char>
              <Char clock={clock} reveal={REVEAL[5]} size={FONT_SIZE}>{CHARS[5]}</Char>
            </View>
          </View>
        </>
      )}
    </View>
  );
}

/** One wordmark letter that fades + rises + scales up as the clock passes its reveal time. */
function Char({
  clock,
  reveal,
  size,
  children,
}: {
  clock: SharedValue<number>;
  reveal: number;
  size: number;
  children: string;
}) {
  const style = useAnimatedStyle(() => {
    'worklet';
    const c = Extrapolation.CLAMP;
    return {
      opacity: interpolate(clock.value, [reveal, reveal + 300], [0, 1], c),
      transform: [
        { translateY: interpolate(clock.value, [reveal, reveal + 420], [14, 0], c) },
        { scale: interpolate(clock.value, [reveal, reveal + 420], [0.82, 1], c) },
      ],
    };
  });
  return <Animated.Text style={[styles.char, { fontSize: size }, style]}>{children}</Animated.Text>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PRIMARY },
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  char: {
    fontFamily: FONT,
    color: SECONDARY,
    letterSpacing: 0.5,
    textShadowColor: 'rgba(10,14,55,0.5)',
    textShadowOffset: { width: 0, height: 8 },
    textShadowRadius: 22,
  },
  flyer: { position: 'absolute' },
});
