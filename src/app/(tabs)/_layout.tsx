import { Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, shadow } from '../../theme';

const TABS: { name: string; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { name: 'index', label: 'Home', icon: 'home-outline' },
  { name: 'split', label: 'Split', icon: 'git-branch-outline' },
  { name: 'insights', label: 'Insights', icon: 'stats-chart-outline' },
  { name: 'profile', label: 'Profile', icon: 'person-outline' },
];

type TabBarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  navigation: {
    emit: (e: { type: string; target: string; canPreventDefault: boolean }) => { defaultPrevented: boolean };
    navigate: (name: never) => void;
  };
};

function TabBar({ state, navigation }: TabBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Build the 4 nav buttons, injecting the FAB in the middle (after Split).
  const left = TABS.slice(0, 2);
  const right = TABS.slice(2);

  const renderTab = (tab: (typeof TABS)[number]) => {
    const routeIndex = state.routes.findIndex((r) => r.name === tab.name);
    const focused = state.index === routeIndex;
    return (
      <Pressable
        key={tab.name}
        style={styles.tab}
        onPress={() => {
          const event = navigation.emit({ type: 'tabPress', target: state.routes[routeIndex].key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(tab.name as never);
        }}
      >
        <Ionicons name={tab.icon} size={22} color={focused ? colors.primary : colors.mutedOnDark} />
        <Text style={[styles.label, { color: focused ? colors.primary : colors.mutedOnDark }]}>{tab.label}</Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.barWrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.bar}>
        {left.map(renderTab)}
        <View style={styles.fabSlot} />
        {right.map(renderTab)}
      </View>
      <Pressable
        style={({ pressed }) => [styles.fab, shadow.floating, pressed && { transform: [{ scale: 0.94 }] }]}
        onPress={() => router.push('/new-expense')}
        accessibilityLabel="Add new expense"
      >
        <Ionicons name="add" size={32} color="#fff" />
      </Pressable>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="split" />
      <Tabs.Screen name="insights" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  barWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: 'transparent',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 26,
    paddingVertical: 10,
    paddingHorizontal: 8,
    width: '100%',
    ...shadow.card,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  fabSlot: {
    width: 64,
  },
  label: {
    fontSize: 11,
    fontWeight: font.semibold,
  },
  fab: {
    position: 'absolute',
    top: -22,
    alignSelf: 'center',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.bg,
  },
});
