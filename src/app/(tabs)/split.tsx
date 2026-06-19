import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../../components/Avatar';
import { useApp } from '../../state/AppContext';
import { colors, font, formatRs, radius, shadow, spacing } from '../../theme';

export default function SplitScreen() {
  const router = useRouter();
  const { me, users, crew, addExpense } = useApp();

  const [title, setTitle] = useState('Dinner at Kolachi');
  const [amountText, setAmountText] = useState('12800');
  const [mode, setMode] = useState<'friends' | 'percentages'>('friends');
  // default include: me + first 3 crew (matches the mockup)
  const defaultIds = useMemo(() => {
    const ids = me ? [me.id] : [];
    return new Set([...ids, ...crew.slice(0, 3).map((c) => c.id)]);
  }, [me, crew]);
  const [selected, setSelected] = useState<Set<number>>(defaultIds);
  const [pct, setPct] = useState<Record<number, string>>({});

  const amount = parseFloat(amountText) || 0;
  const includedIds = users.filter((u) => selected.has(u.id)).map((u) => u.id);
  const count = includedIds.length || 1;
  const perPerson = amount / count;

  const pctTotal = includedIds.reduce((sum, id) => sum + (parseFloat(pct[id] ?? String(Math.round(100 / count))) || 0), 0);

  const toggle = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const save = async () => {
    if (!me) return;
    if (amount <= 0) {
      Alert.alert('Enter an amount', 'Add the total amount to split.');
      return;
    }
    if (includedIds.length < 2) {
      Alert.alert('Add people', 'Select at least two people to split between.');
      return;
    }
    let shares: Record<number, number> | undefined;
    if (mode === 'percentages') {
      if (Math.round(pctTotal) !== 100) {
        Alert.alert('Percentages must total 100%', `Currently ${Math.round(pctTotal)}%.`);
        return;
      }
      shares = {};
      for (const id of includedIds) {
        const p = parseFloat(pct[id] ?? String(Math.round(100 / count))) || 0;
        shares[id] = (amount * p) / 100;
      }
    }
    await addExpense({
      title,
      amount,
      category: 'Food',
      note: `Split ${includedIds.length} ways`,
      paidBy: me.id,
      type: 'split',
      participants: includedIds,
      shares,
    });
    Alert.alert('Split saved', `${formatRs(amount)} split between ${includedIds.length} people.`, [
      { text: 'Done', onPress: () => router.push('/') },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Split the bill</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* hero */}
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Total to split</Text>
          <View style={styles.amountRow}>
            <Text style={styles.rs}>Rs</Text>
            <TextInput
              style={styles.amountInput}
              value={amountText}
              onChangeText={(t) => setAmountText(t.replace(/[^0-9.]/g, ''))}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.mutedOnDark}
            />
          </View>
          <View style={styles.titleChip}>
            <Ionicons name="restaurant-outline" size={14} color={colors.amber} />
            <TextInput style={styles.titleInput} value={title} onChangeText={setTitle} placeholder="What's it for?" placeholderTextColor={colors.mutedOnDark} />
          </View>
        </View>

        {/* mode toggle */}
        <View style={styles.toggle}>
          <Pressable style={[styles.toggleBtn, mode === 'friends' && styles.toggleActive]} onPress={() => setMode('friends')}>
            <Text style={[styles.toggleText, mode === 'friends' && styles.toggleTextActive]}>Friends</Text>
          </Pressable>
          <Pressable style={[styles.toggleBtn, mode === 'percentages' && styles.toggleActive]} onPress={() => setMode('percentages')}>
            <Text style={[styles.toggleText, mode === 'percentages' && styles.toggleTextActive]}>Percentages</Text>
          </Pressable>
        </View>

        <View style={styles.includeHead}>
          <Text style={styles.includeHint}>Tap to include · {includedIds.length} sharing</Text>
          {mode === 'friends' ? <Text style={styles.eachHint}>{formatRs(perPerson)} each</Text> : null}
        </View>

        {/* people grid */}
        <View style={styles.grid}>
          {users.map((u) => {
            const isSel = selected.has(u.id);
            return (
              <Pressable key={u.id} style={styles.person} onPress={() => toggle(u.id)}>
                <Avatar initials={u.initials} color={u.color} size={64} selected={isSel} dimmed={!isSel} />
                <Text style={[styles.personName, !isSel && { color: colors.textMuted }]} numberOfLines={1}>
                  {u.is_me ? 'You' : u.name.split(' ')[0]}
                </Text>
                {mode === 'percentages' && isSel ? (
                  <View style={styles.pctRow}>
                    <TextInput
                      style={styles.pctInput}
                      keyboardType="numeric"
                      value={pct[u.id] ?? String(Math.round(100 / count))}
                      onChangeText={(t) => setPct((p) => ({ ...p, [u.id]: t.replace(/[^0-9]/g, '') }))}
                    />
                    <Text style={styles.pctSign}>%</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {/* summary card */}
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Each person pays</Text>
            <Text style={styles.summaryValue}>{mode === 'friends' ? formatRs(perPerson) : `~${formatRs(amount / count)}`}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryMuted}>Split between</Text>
            <Text style={styles.summaryMutedStrong}>{includedIds.length} people</Text>
          </View>
          {mode === 'percentages' ? (
            <>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryMuted}>Allocated</Text>
                <Text style={[styles.summaryMutedStrong, { color: Math.round(pctTotal) === 100 ? colors.green : colors.red }]}>
                  {Math.round(pctTotal)}%
                </Text>
              </View>
            </>
          ) : null}
        </View>

        <Pressable style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.9 }]} onPress={save}>
          <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
          <Text style={styles.saveText}>Save split</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  topBar: { alignItems: 'center', paddingVertical: spacing.md },
  topTitle: { fontSize: 19, fontWeight: font.black, color: colors.text },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: 130, gap: spacing.lg },

  hero: { backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing.xl, alignItems: 'center', ...shadow.card },
  heroLabel: { color: colors.mutedOnDark, fontSize: 14, fontWeight: font.medium },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  rs: { color: colors.textOnDark, fontSize: 26, fontWeight: font.bold },
  amountInput: { color: colors.textOnDark, fontSize: 46, fontWeight: font.black, minWidth: 80, textAlign: 'center', padding: 0 },
  titleChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.cardSoft, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, marginTop: spacing.md },
  titleInput: { color: colors.textOnDark, fontSize: 14, fontWeight: font.semibold, minWidth: 120, padding: 0 },

  toggle: { flexDirection: 'row', backgroundColor: colors.bgSoft, borderRadius: radius.pill, padding: 4 },
  toggleBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.pill, alignItems: 'center' },
  toggleActive: { backgroundColor: colors.card },
  toggleText: { fontWeight: font.bold, color: colors.textMuted, fontSize: 14 },
  toggleTextActive: { color: colors.textOnDark },

  includeHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  includeHint: { color: colors.textMuted, fontSize: 14 },
  eachHint: { color: colors.primary, fontSize: 15, fontWeight: font.black },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, justifyContent: 'flex-start' },
  person: { width: 72, alignItems: 'center', gap: 6 },
  personName: { fontSize: 13, fontWeight: font.semibold, color: colors.text },
  pctRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.sm, paddingHorizontal: 6, ...shadow.card },
  pctInput: { width: 30, textAlign: 'center', fontWeight: font.bold, color: colors.text, paddingVertical: 4 },
  pctSign: { color: colors.textMuted, fontWeight: font.bold },

  summary: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xl, ...shadow.card },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 16, fontWeight: font.bold, color: colors.text },
  summaryValue: { fontSize: 24, fontWeight: font.black, color: colors.text },
  summaryDivider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  summaryMuted: { color: colors.textMuted, fontSize: 14 },
  summaryMutedStrong: { color: colors.text, fontWeight: font.bold, fontSize: 14 },

  saveBtn: { flexDirection: 'row', gap: 8, backgroundColor: colors.primary, borderRadius: radius.md, height: 56, alignItems: 'center', justifyContent: 'center', ...shadow.floating },
  saveText: { color: '#fff', fontSize: 17, fontWeight: font.bold },
});
