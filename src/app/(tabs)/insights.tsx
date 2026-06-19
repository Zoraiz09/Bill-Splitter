import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { categoryIcon, MONTH_LABELS } from '../../lib/format';
import { useApp } from '../../state/AppContext';
import { colors, font, formatRs, radius, shadow, spacing } from '../../theme';

type Tab = 'All' | 'Personal' | 'Splits';

export default function InsightsScreen() {
  const { me, expenses, settings } = useApp();
  const [tab, setTab] = useState<Tab>('All');
  const [allTime, setAllTime] = useState(false);

  const myShare = useMemo(
    () => (e: (typeof expenses)[number]) => e.shares.find((s) => s.user_id === me?.id)?.share ?? 0,
    [me],
  );

  const filtered = useMemo(
    () => expenses.filter((e) => (tab === 'All' ? true : tab === 'Personal' ? e.type === 'personal' : e.type === 'split')),
    [expenses, tab],
  );

  const now = new Date();
  const monthKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;

  // last 5 months for the bar chart
  const months = useMemo(() => {
    const arr: { key: string; label: string; total: number }[] = [];
    for (let i = 4; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      arr.push({ key: monthKey(d), label: MONTH_LABELS[d.getMonth()], total: 0 });
    }
    for (const e of filtered) {
      const k = monthKey(new Date(e.date));
      const slot = arr.find((m) => m.key === k);
      if (slot) slot.total += myShare(e);
    }
    return arr;
  }, [filtered, myShare]);

  const maxMonth = Math.max(...months.map((m) => m.total), 1);
  const thisMonthKey = monthKey(now);
  const prevMonthKey = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const thisMonthTotal = months.find((m) => m.key === thisMonthKey)?.total ?? 0;
  const prevMonthTotal = months.find((m) => m.key === prevMonthKey)?.total ?? 0;
  const changePct = prevMonthTotal > 0 ? Math.round(((thisMonthTotal - prevMonthTotal) / prevMonthTotal) * 100) : 0;

  const budget = Number(settings.monthly_budget || 0);
  const budgetPct = budget > 0 ? Math.min(thisMonthTotal / budget, 1) : 0;
  const budgetLeft = Math.max(budget - thisMonthTotal, 0);

  const monthBills = filtered.filter((e) => monthKey(new Date(e.date)) === thisMonthKey);
  const avgBill = monthBills.length ? thisMonthTotal / monthBills.length : 0;
  const splitCount = expenses.filter((e) => e.type === 'split').length;
  const groups = new Set<number>();
  expenses.forEach((e) => e.shares.forEach((s) => s.user_id !== me?.id && groups.add(s.user_id)));

  // where it went — category breakdown
  const breakdown = useMemo(() => {
    const source = allTime ? filtered : filtered.filter((e) => monthKey(new Date(e.date)) === thisMonthKey);
    const map: Record<string, number> = {};
    for (const e of source) map[e.category] = (map[e.category] || 0) + myShare(e);
    const total = Object.values(map).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(map)
      .map(([category, amount]) => ({ category, amount, pct: amount / total }))
      .sort((a, b) => b.amount - a.amount);
  }, [filtered, allTime, myShare]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Insights</Text>
        <Pressable style={styles.iconBtn} onPress={() => setAllTime((v) => !v)}>
          <Ionicons name="options-outline" size={20} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* tabs */}
        <View style={styles.tabs}>
          {(['All', 'Personal', 'Splits'] as Tab[]).map((t) => (
            <Pressable key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
            </Pressable>
          ))}
        </View>

        {/* chart card */}
        <View style={styles.chartCard}>
          <View style={styles.chartTop}>
            <Text style={styles.chartLabel}>Total spent · this month</Text>
            <View style={[styles.changePill, { backgroundColor: changePct >= 0 ? 'rgba(200,85,58,0.18)' : 'rgba(169,194,63,0.18)' }]}>
              <Ionicons name={changePct >= 0 ? 'arrow-up' : 'arrow-down'} size={12} color={changePct >= 0 ? colors.red : colors.greenBright} />
              <Text style={[styles.changeText, { color: changePct >= 0 ? colors.red : colors.greenBright }]}>{Math.abs(changePct)}%</Text>
            </View>
          </View>
          <Text style={styles.chartAmount}>{formatRs(thisMonthTotal)}</Text>
          <View style={styles.bars}>
            {months.map((m) => {
              const isCurrent = m.key === thisMonthKey;
              const h = 30 + (m.total / maxMonth) * 90;
              return (
                <View key={m.key} style={styles.barCol}>
                  {isCurrent ? (
                    <View style={styles.barTag}>
                      <Text style={styles.barTagText}>{formatRs(m.total)}</Text>
                    </View>
                  ) : null}
                  <View style={[styles.bar, { height: h, backgroundColor: isCurrent ? colors.primary : m.key === prevMonthKey ? colors.amber : colors.cardSoft }]} />
                  <Text style={[styles.barLabel, isCurrent && { color: colors.textOnDark, fontWeight: font.black }]}>{m.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* budget */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Monthly budget</Text>
            <Text style={styles.budgetNums}>
              {formatRs(thisMonthTotal)} / {formatRs(budget)}
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${budgetPct * 100}%`, backgroundColor: budgetPct >= 1 ? colors.red : colors.primary }]} />
          </View>
          <Text style={styles.budgetHint}>
            {formatRs(budgetLeft)} left · {budgetPct < 1 ? 'on track for the month' : 'over budget'}
          </Text>
        </View>

        {/* stat cards */}
        <View style={styles.statRow}>
          <View style={[styles.card, styles.statCard]}>
            <Text style={styles.statLabel}>Avg / bill</Text>
            <Text style={styles.statValue}>{formatRs(avgBill)}</Text>
            <Text style={styles.statSub}>{monthBills.length} bills this month</Text>
          </View>
          <View style={[styles.card, styles.statCard]}>
            <Text style={styles.statLabel}>Bills split</Text>
            <Text style={styles.statValue}>{splitCount}</Text>
            <Text style={styles.statSub}>across {groups.size} people</Text>
          </View>
        </View>

        {/* where it went */}
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Where it went</Text>
          <Text style={styles.rangeLabel}>{allTime ? 'All time' : 'This month'}</Text>
        </View>
        <View style={{ gap: spacing.md }}>
          {breakdown.length === 0 ? (
            <Text style={styles.empty}>No spending in this period.</Text>
          ) : (
            breakdown.map((b) => (
              <View key={b.category} style={styles.breakRow}>
                <View style={styles.breakIcon}>
                  <Ionicons name={categoryIcon(b.category)} size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.breakName}>{b.category}</Text>
                    <Text style={styles.breakAmount}>{formatRs(b.amount)}</Text>
                  </View>
                  <View style={styles.breakTrack}>
                    <View style={[styles.breakFill, { width: `${b.pct * 100}%` }]} />
                  </View>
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
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  topTitle: { fontSize: 22, fontWeight: font.black, color: colors.text },
  iconBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: 120, gap: spacing.lg },

  tabs: { flexDirection: 'row', backgroundColor: colors.bgSoft, borderRadius: radius.pill, padding: 4 },
  tab: { flex: 1, paddingVertical: 11, borderRadius: radius.pill, alignItems: 'center' },
  tabActive: { backgroundColor: colors.card },
  tabText: { fontWeight: font.bold, color: colors.textMuted, fontSize: 14 },
  tabTextActive: { color: colors.textOnDark },

  chartCard: { backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing.xl, ...shadow.card },
  chartTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chartLabel: { color: colors.mutedOnDark, fontSize: 14 },
  changePill: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill },
  changeText: { fontSize: 12, fontWeight: font.bold },
  chartAmount: { color: colors.textOnDark, fontSize: 38, fontWeight: font.black, marginTop: 4, letterSpacing: -1 },
  bars: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: spacing.xl, height: 150 },
  barCol: { flex: 1, alignItems: 'center', gap: 8 },
  bar: { width: 30, borderRadius: 10 },
  barLabel: { color: colors.mutedOnDark, fontSize: 12 },
  barTag: { backgroundColor: colors.bg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, position: 'absolute', top: -22, zIndex: 2 },
  barTagText: { fontSize: 11, fontWeight: font.bold, color: colors.text },

  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, ...shadow.card },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: font.bold, color: colors.text },
  budgetNums: { fontSize: 13, color: colors.textMuted, fontWeight: font.semibold },
  track: { height: 10, backgroundColor: colors.borderSoft, borderRadius: 5, marginVertical: spacing.md, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5 },
  budgetHint: { color: colors.green, fontSize: 13, fontWeight: font.semibold },

  statRow: { flexDirection: 'row', gap: spacing.md },
  statCard: { flex: 1 },
  statLabel: { color: colors.textMuted, fontSize: 13 },
  statValue: { fontSize: 24, fontWeight: font.black, color: colors.text, marginTop: 4 },
  statSub: { color: colors.textMuted, fontSize: 12, marginTop: 4 },

  sectionTitle: { fontSize: 19, fontWeight: font.black, color: colors.text },
  rangeLabel: { color: colors.primary, fontWeight: font.bold, fontSize: 13 },
  breakRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, ...shadow.card },
  breakIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  breakName: { fontSize: 15, fontWeight: font.bold, color: colors.text },
  breakAmount: { fontSize: 14, fontWeight: font.black, color: colors.text },
  breakTrack: { height: 7, backgroundColor: colors.borderSoft, borderRadius: 4, marginTop: 8, overflow: 'hidden' },
  breakFill: { height: 7, borderRadius: 4, backgroundColor: colors.primary },
  empty: { color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.lg },
});
