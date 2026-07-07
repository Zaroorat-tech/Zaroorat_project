import { Tabs } from 'expo-router';
import { StyleSheet, View, Platform } from 'react-native';
import { Colors } from '../../src/core/theme/colors';

// ─── Tab icon helpers ────────────────────────────────────────────────────────
// Using Unicode emoji icons for cross-platform support in this milestone.
// Replace with @expo/vector-icons when vector icon integration is added.

type TabIconProps = { emoji: string; focused: boolean };

function TabIcon({ emoji, focused }: TabIconProps) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconFocused]}>
      {/* Text-based emoji icon */}
      <View style={{ opacity: focused ? 1 : 0.55 }}>
        {/* We use a placeholder approach with emoji rendered as View children */}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.brand.primary,
        tabBarInactiveTintColor: Colors.text.tertiary,
        tabBarLabelStyle: styles.label,
        tabBarShowLabel: true,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="home/index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconDot, focused && styles.iconDotActive]} />
          ),
        }}
      />
      <Tabs.Screen
        name="activity/index"
        options={{
          title: 'Activity',
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconDot, focused && styles.iconDotActive]} />
          ),
        }}
      />
      <Tabs.Screen
        name="wallet/index"
        options={{
          title: 'Wallet',
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconDot, focused && styles.iconDotActive]} />
          ),
        }}
      />
      <Tabs.Screen
        name="offers/index"
        options={{
          title: 'Offers',
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconDot, focused && styles.iconDotActive]} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile/index"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconDot, focused && styles.iconDotActive]} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    height: Platform.OS === 'ios' ? 88 : 64,
    paddingBottom: Platform.OS === 'ios' ? 28 : 8,
    paddingTop: 8,
    elevation: 16,
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  iconWrap: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  iconFocused: {
    backgroundColor: `${Colors.brand.primary}12`,
  },
  iconDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.border.strong,
    marginBottom: 2,
  },
  iconDotActive: {
    backgroundColor: Colors.brand.primary,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
