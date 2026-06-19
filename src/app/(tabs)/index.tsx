import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../../components/Avatar';
import { useApp } from '../../state/AppContext';
import { categoryIcon, relativeDay } from '../../lib/format';
import { colors, font, formatRs, radius, shadow, spacing } from '../../theme';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning,';
  if (h < 18) return 'Good afternoon,';
  return 'Good evening,';
}

export default function HomeScreen() {
  const router = useRouter();
  const { me, crew, balances, activity, settings } = useApp();
  const recent = activity.slice(0, 6);
  const notif = Number(settings.notif_count || 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Avatar initials={me?.initials} color={me?.color} size={46} />
            <View>
              <Text style={styles.greet}>{greeting()}</Text>
              <Text style={styles.name}>{me?.name ?? 'You'}</Text>
            </View>
          </View>
          <Pressable style={styles.bell} onPress={() => router.push('/notifications')}>
            <Ionicons name="notifications-outline" size={22} color={colors.text} />
            {notif > 0 ? <View style={styles.bellDot} /> : null}
          </Pressable>
        </View>

        {/* net balance hero */}
        <View style={styles.hero}>
          <View style={styles.heroTopRow}>
            <Text style={styles.heroLabel}>Net balance</Text>
            <View style={styles.pill}>
              <Ionicons name="trending-up" size={13} color={colors.greenBright} />
              <Text style={styles.pillText}>settled up soon</Text>
            </View>
          </View>
          <Text style={styles.heroAmount}>{formatRs(balances.net, true)}</Text>
          <View style={styles.heroSplit}>
            <View style={styles.heroBox}>
              <View style={styles.dotRow}>
                <View style={[styles.dot, { backgroundColor: colors.greenBright }]} />
                <Text style={styles.heroBoxLabel}>You're owed</Text>
              </View>
              <Text style={styles.heroBoxAmount}>{formatRs(balances.owed)}</Text>
            </View>
            <View style={styles.heroBox}>
              <View style={styles.dotRow}>
                <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                <Text style={styles.heroBoxLabel}>You owe</Text>
              </View>
              <Text style={styles.heroBoxAmount}>{formatRs(balances.owe)}</Text>
            </View>
          </View>
        </View>

        {/* quick actions */}
        <View style={styles.actions}>
          <Pressable style={({ pressed }) => [styles.action, styles.actionPrimary, pressed && styles.pressed]} onPress={() => router.push('/new-expense')}>
            <Ionicons name="add" size={24} color="#fff" />
            <Text style={styles.actionPrimaryText}>Add bill</Text>
          </Pressable>
          <Pressable style={({ pressed }) => [styles.action, styles.actionLight, pressed && styles.pressed]} onPress={() => router.push('/split')}>
            <Ionicons name="git-branch-outline" size={22} color={colors.text} />
            <Text style={styles.actionLightText}>Split</Text>
          </Pressable>
          <Pressable style={({ pressed }) => [styles.action, styles.actionLight, pressed && styles.pressed]} onPress={() => router.push('/crew')}>
            <Ionicons name="people-outline" size={22} color={colors.text} />
            <Text style={styles.actionLightText}>Crew</Text>
          </Pressable>
        </View>

        {/* crew */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Your crew</Text>
          <Pressable onPress={() => router.push('/crew')}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.crewRow}>
          <Pressable style={styles.crewItem} onPress={() => router.push('/crew')}>
            <View style={styles.invite}>
              <Ionicons name="add" size={24} color={colors.primary} />
            </View>
            <Text style={styles.crewName}>Invite</Text>
          </Pressable>
          {crew.map((c) => {
            const net = balances.perFriend[c.id] || 0;
            return (
              <Pressable key={c.id} style={styles.crewItem} onPress={() => router.push('/crew')}>
                <Avatar initials={c.initials} color={c.color} size={56} />
                <Text style={styles.crewName} numberOfLines={1}>
                  {c.name.split(' ')[0]}
                </Text>
                <Text style={[styles.crewAmount, { color: net >= 0 ? colors.green : colors.red }]}>
                  {formatRs(net, true)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* recent activity */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Recent activity</Text>
          <Pressable onPress={() => router.push('/insights')}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>
        <View style={{ gap: spacing.md }}>
          {recent.length === 0 ? (
            <Text style={styles.empty}>No activity yet. Add your first bill!</Text>
          ) : (
            recent.map((a) => (
              <View key={a.id} style={styles.activity}>
                <View style={styles.activityIcon}>
                  <Ionicons name={categoryIcon(a.category)} size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.activityTitle}>{a.title}</Text>
                  <Text style={styles.activitySub} numberOfLines={1}>
                    {a.subtitle}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text
                    style={[
                      styles.activityAmount,
                      { color: a.kind === 'owed' ? colors.green : a.kind === 'owe' ? colors.red : colors.text },
                    ]}
                  >
                    {a.kind === 'personal' ? formatRs(a.displayAmount) : formatRs(a.displayAmount, true)}
                  </Text>
                  <Text style={styles.activityDate}>{relativeDay(a.date)}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: 120, gap: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  greet: { color: colors.textMuted, fontSize: 14 },
  name: { color: colors.text, fontSize: 19, fontWeight: font.black },
  bell: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  bellDot: { position: 'absolute', top: 12, right: 13, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.primary },

  hero: { backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing.xl, ...shadow.card },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLabel: { color: colors.mutedOnDark, fontSize: 15, fontWeight: font.medium },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(169,194,63,0.15)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  pillText: { color: colors.greenBright, fontSize: 12, fontWeight: font.semibold },
  heroAmount: { color: colors.textOnDark, fontSize: 44, fontWeight: font.black, marginTop: 6, letterSpacing: -1 },
  heroSplit: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  heroBox: { flex: 1, backgroundColor: colors.cardSoft, borderRadius: radius.lg, padding: spacing.lg },
  dotRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  heroBoxLabel: { color: colors.mutedOnDark, fontSize: 13 },
  heroBoxAmount: { color: colors.textOnDark, fontSize: 22, fontWeight: font.black, marginTop: 6 },

  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1, borderRadius: radius.lg, height: 86, alignItems: 'center', justifyContent: 'center', gap: 6 },
  actionPrimary: { backgroundColor: colors.primary, ...shadow.card },
  actionPrimaryText: { color: '#fff', fontWeight: font.bold, fontSize: 14 },
  actionLight: { backgroundColor: colors.surface, ...shadow.card },
  actionLightText: { color: colors.text, fontWeight: font.bold, fontSize: 14 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },

  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xs },
  sectionTitle: { fontSize: 19, fontWeight: font.black, color: colors.text },
  seeAll: { color: colors.primary, fontWeight: font.bold, fontSize: 13 },

  crewRow: { gap: spacing.lg, paddingVertical: 4, paddingRight: spacing.lg },
  crewItem: { alignItems: 'center', gap: 6, width: 64 },
  invite: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  crewName: { fontSize: 13, fontWeight: font.semibold, color: colors.text },
  crewAmount: { fontSize: 12, fontWeight: font.bold },

  activity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  activityIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  activityTitle: { fontSize: 15, fontWeight: font.bold, color: colors.text },
  activitySub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  activityAmount: { fontSize: 15, fontWeight: font.black },
  activityDate: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  empty: { color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
});
