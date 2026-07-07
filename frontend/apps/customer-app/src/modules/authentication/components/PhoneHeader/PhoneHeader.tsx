import React from 'react';
import { View, Image, TouchableOpacity, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../../../../shared/ui';
import { theme } from '../../../../core/theme';

const VEHICLES = require('../../../../../assets/intro/vehicles.png');
const WORDMARK = require('../../../../../assets/intro/zaroorat-wordmark-white.png');

// White, transparent wordmark generated from the brand logo — 1128×232.
const WORDMARK_AR = 1128 / 232;

// vehicles.png is a 1024² JPEG (no transparency) whose vehicles occupy only the
// vertical band 412–621px. We crop to that band and paint the hero the same navy
// so the illustration reads as an edge-blended graphic — not a boxed image.
const BAND_TOP = 412 / 1024;
const BAND_BOTTOM = 621 / 1024;
const BAND_HEIGHT = BAND_BOTTOM - BAND_TOP;

interface PhoneHeaderProps {
  onHelpPress?: () => void;
}

/**
 * Auth hero — solid navy band with the Zaroorat wordmark top-left and a
 * full-bleed vehicle illustration below. Everything scales with the viewport.
 */
export function PhoneHeader({ onHelpPress }: PhoneHeaderProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Wordmark — sized by height, clamped for tablets.
  const wordmarkH = Math.min(width * 0.1, 42);
  const wordmarkW = wordmarkH * WORDMARK_AR;

  // Full-bleed vehicle strip cropped to the vehicle band.
  const bandW = width;
  const padY = bandW * 0.02;
  const stripHeight = bandW * BAND_HEIGHT + padY * 2;

  const heroMinHeight = Math.max(height * 0.34, 250);

  return (
    <View
      className="w-full px-8 pb-8 bg-brand-hero"
      style={{ paddingTop: insets.top + theme.spacing.s, minHeight: heroMinHeight }}
    >
      <Animated.View entering={FadeIn.duration(400)} className="flex-row justify-end">
        <TouchableOpacity
          className="flex-row items-center gap-1 bg-white rounded-full pl-1 pr-4 py-1"
          style={theme.shadow.small}
          onPress={onHelpPress}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Help"
        >
          <View className="w-[22px] h-[22px] rounded-full border-[1.5px] border-brand items-center justify-center">
            <Text variant="bodySmall" weight="bold" color="brand">?</Text>
          </View>
          <Text variant="bodySmall" weight="semibold" color="brand">Help</Text>
        </TouchableOpacity>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(600).delay(80)} className="flex-1 justify-end">
        <Image
          source={WORDMARK}
          style={{ width: wordmarkW, height: wordmarkH }}
          resizeMode="contain"
          accessibilityLabel="Zaroorat"
        />
        <Text
          variant="body"
          color="inverse"
          numberOfLines={1}
          style={{ opacity: 0.75, marginTop: theme.spacing.s }}
        >
          Your ride, whenever you need.
        </Text>
      </Animated.View>

      {/* Full-bleed illustration; negative margins cancel the hero padding, overflow
          hides the JPEG's empty navy so it blends into the hero. */}
      <Animated.View
        entering={FadeInUp.duration(700).delay(160)}
        style={{
          height: stripHeight,
          marginTop: theme.spacing.l,
          marginHorizontal: -theme.spacing.xl,
          overflow: 'hidden',
        }}
      >
        <Image
          source={VEHICLES}
          style={{ width: bandW, height: bandW, marginTop: -(bandW * BAND_TOP - padY) }}
          resizeMode="cover"
        />
      </Animated.View>
    </View>
  );
}
