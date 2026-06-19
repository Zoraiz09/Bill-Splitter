import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { categoryIcon, relativeDay } from '../lib/format';
import { useApp } from '../state/AppContext';
import { colors, font, formatRs, radius, shadow, spacing } from '../theme';

export default function NotificationsScreen() {
  const router = useRouter();
  const { activity, setSetting, settings } = useApp();
  const unread = Number(settings.notif_count || 0);
  const items = activity.slice(0, 8);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Notifications</Text>
        <Pressable style={styles.iconBtn} onPress={() => setSetting('notif_count', '0')}>
          <Ionicons name="checkmark-done" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {unread > 0 ? <Text style={styles.unread}>{unread} new · tap ✓ to mark all read</Text> : <Text style={styles.unread}>You’re all caught up 🎉</Text>}
        {items.map((a, i) => (
          <View key={a.id} style={styles.item}>
            <View style={styles.icon}>
              <Ionicons name={categoryIcon(a.category)} size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>
                {a.kind === 'owed' ? `${a.title} — you’re owed ${formatRs(a.displayAmount)}` : a.kind === 'owe' ? `${a.title} — you owe ${formatRs(-a.displayAmount)}` : `${a.title} added`}
              </Text>
              <Text style={styles.sub}>
                {a.subtitle} · {relativeDay(a.date)}
              </Text>
            </View>
            {i < unread ? <View style={styles.dot} /> : null}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  iconBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  topTitle: { fontSize: 19, fontWeight: font.black, color: colors.text },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: 60, gap: spacing.md },
  unread: { color: colors.textMuted, fontSize: 13, marginTop: spacing.sm, marginBottom: spacing.xs },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, ...shadow.card },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 14, fontWeight: font.bold, color: colors.text },
  sub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.primary },
});
