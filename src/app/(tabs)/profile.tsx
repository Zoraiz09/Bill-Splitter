import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../../components/Avatar';
import { useApp } from '../../state/AppContext';
import { colors, font, formatRsCompact, radius, shadow, spacing } from '../../theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { me, balances, expenses, settings, logout } = useApp();
  const notif = Number(settings.notif_count || 0);

  const menu: { icon: keyof typeof import('@expo/vector-icons').Ionicons.glyphMap; label: string; badge?: number; onPress: () => void }[] = [
    {
      icon: 'card-outline',
      label: 'Payment methods',
      onPress: () =>
        Alert.alert('Payment methods', 'Linked accounts:\n\n•  Easypaisa  ••• 4821\n•  HBL Debit  ••• 7790\n\nManage these in settings.'),
    },
    { icon: 'notifications-outline', label: 'Notifications', badge: notif, onPress: () => router.push('/notifications') },
    {
      icon: 'star-outline',
      label: 'Invite friends, earn Rs 500',
      onPress: () => Alert.alert('Invite friends', 'Your invite link tally.app/u/zain has been copied. Share it to earn Rs 500 when a friend joins!'),
    },
    { icon: 'help-circle-outline', label: 'Help & support', onPress: () => Alert.alert('Help & support', 'Reach us at help@tally.app — we usually reply within a day.') },
  ];

  const confirmLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <View style={styles.iconBtn} />
        <Text style={styles.topTitle}>Profile</Text>
        <Pressable
          style={styles.iconBtn}
          onPress={() =>
            Alert.alert('Menu', undefined, [
              { text: 'Edit profile', onPress: () => Alert.alert('Edit profile', 'Profile editing coming soon.') },
              { text: 'Settings', onPress: () => Alert.alert('Settings', 'Settings coming soon.') },
              { text: 'Log out', style: 'destructive', onPress: confirmLogout },
              { text: 'Cancel', style: 'cancel' },
            ])
          }
        >
          <Ionicons name="menu" size={22} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* identity card */}
        <View style={styles.card}>
          <View style={styles.identity}>
            <Avatar initials={me?.initials} color={me?.color} size={64} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{me?.name ?? 'You'}</Text>
              <Text style={styles.handle}>
                {settings.handle ?? '@you'} · joined {settings.joined_year ?? '2024'}
              </Text>
            </View>
          </View>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Owed</Text>
              <Text style={[styles.statValue, { color: colors.greenBright }]}>{formatRsCompact(balances.owed)}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Owe</Text>
              <Text style={[styles.statValue, { color: colors.amber }]}>{formatRsCompact(balances.owe)}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Bills</Text>
              <Text style={[styles.statValue, { color: colors.textOnDark }]}>{expenses.length}</Text>
            </View>
          </View>
        </View>

        {/* menu */}
        <View style={styles.menu}>
          {menu.map((m, i) => (
            <Pressable key={m.label} style={[styles.menuItem, i < menu.length - 1 && styles.menuBorder]} onPress={m.onPress}>
              <View style={styles.menuIcon}>
                <Ionicons name={m.icon} size={20} color={colors.primary} />
              </View>
              <Text style={styles.menuLabel}>{m.label}</Text>
              {m.badge ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{m.badge}</Text>
                </View>
              ) : null}
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>

        <Pressable style={({ pressed }) => [styles.logout, pressed && { opacity: 0.85 }]} onPress={confirmLogout}>
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  iconBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  topTitle: { fontSize: 22, fontWeight: font.black, color: colors.text },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: 120, gap: spacing.lg },

  card: { backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing.xl, ...shadow.card },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  name: { color: colors.textOnDark, fontSize: 22, fontWeight: font.black },
  handle: { color: colors.mutedOnDark, fontSize: 14, marginTop: 4 },
  stats: { flexDirection: 'row', backgroundColor: colors.cardSoft, borderRadius: radius.lg, marginTop: spacing.xl, paddingVertical: spacing.lg },
  stat: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: colors.cardLine },
  statLabel: { color: colors.mutedOnDark, fontSize: 13 },
  statValue: { fontSize: 18, fontWeight: font.black, marginTop: 4 },

  menu: { backgroundColor: colors.surface, borderRadius: radius.lg, ...shadow.card },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.lg },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  menuIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 16, fontWeight: font.semibold, color: colors.text },
  badge: { backgroundColor: colors.primary, minWidth: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 7 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: font.bold },

  logout: { backgroundColor: colors.surface, borderRadius: radius.md, height: 56, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  logoutText: { color: colors.primary, fontSize: 16, fontWeight: font.bold },
});
