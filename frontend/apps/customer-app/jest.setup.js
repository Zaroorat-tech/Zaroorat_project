/* eslint-disable @typescript-eslint/no-var-requires */

// ── AsyncStorage: in-memory ──────────────────────────────────────────────────
jest.mock('@react-native-async-storage/async-storage', () => {
  let store = {};
  return {
    __esModule: true,
    default: {
      getItem: jest.fn((key) => Promise.resolve(key in store ? store[key] : null)),
      setItem: jest.fn((key, value) => {
        store[key] = value;
        return Promise.resolve();
      }),
      removeItem: jest.fn((key) => {
        delete store[key];
        return Promise.resolve();
      }),
      clear: jest.fn(() => {
        store = {};
        return Promise.resolve();
      }),
      getAllKeys: jest.fn(() => Promise.resolve(Object.keys(store))),
      multiRemove: jest.fn((keys) => {
        keys.forEach((k) => delete store[k]);
        return Promise.resolve();
      }),
    },
  };
});

// ── Reanimated: lightweight synchronous mock ─────────────────────────────────
jest.mock('react-native-reanimated', () => {
  const { View, Text, Image, ScrollView } = require('react-native');
  const chain = () => {
    const o = () => o;
    ['duration', 'delay', 'springify', 'damping', 'stiffness', 'build', 'reduceMotion'].forEach(
      (m) => {
        o[m] = () => o;
      },
    );
    return o;
  };
  const layout = {};
  ['FadeIn', 'FadeInUp', 'FadeInDown', 'FadeInLeft', 'FadeInRight', 'FadeOut', 'SlideInDown', 'SlideInUp'].forEach(
    (k) => {
      layout[k] = chain();
    },
  );
  const Animated = { View, Text, Image, ScrollView, createAnimatedComponent: (c) => c };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    useSharedValue: (v) => ({ value: v }),
    useAnimatedKeyboard: () => ({ height: { value: 0 }, state: { value: 0 } }),
    useAnimatedStyle: (fn) => {
      try {
        return fn();
      } catch {
        return {};
      }
    },
    useDerivedValue: (fn) => ({ value: fn ? fn() : undefined }),
    withTiming: (v) => v,
    withSpring: (v) => v,
    withRepeat: (v) => v,
    withDelay: (_d, v) => v,
    withSequence: (...v) => v[0],
    interpolate: () => 0,
    interpolateColor: (_v, _i, out) => (out && out[0]) || 'transparent',
    runOnJS: (fn) => fn,
    runOnUI: (fn) => fn,
    Easing: {
      in: () => (x) => x,
      out: () => (x) => x,
      inOut: () => (x) => x,
      ease: (x) => x,
      elastic: () => (x) => x,
      linear: (x) => x,
    },
    ...layout,
  };
});

// ── Safe-area context: zero insets ───────────────────────────────────────────
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const inset = { top: 0, bottom: 0, left: 0, right: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };
  // Plain host-tag strings (no createElement) so the NativeWind babel transform
  // has no JSX to wrap inside this hoisted mock factory.
  return {
    __esModule: true,
    SafeAreaProvider: 'SafeAreaProvider',
    SafeAreaView: 'SafeAreaView',
    useSafeAreaInsets: () => inset,
    useSafeAreaFrame: () => frame,
    SafeAreaInsetsContext: React.createContext(inset),
    SafeAreaFrameContext: React.createContext(frame),
  };
});

// ── Keyboard controller: inert passthrough + zero keyboard height ────────────
jest.mock('react-native-keyboard-controller', () => ({
  __esModule: true,
  KeyboardProvider: ({ children }) => children,
  KeyboardStickyView: ({ children }) => children,
  KeyboardAvoidingView: ({ children }) => children,
  useReanimatedKeyboardAnimation: () => ({ height: { value: 0 }, progress: { value: 0 } }),
  useKeyboardHandler: () => {},
  KeyboardController: { dismiss: jest.fn(), setInputMode: jest.fn() },
}));

// ── Expo modules ─────────────────────────────────────────────────────────────
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve()) }));
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
