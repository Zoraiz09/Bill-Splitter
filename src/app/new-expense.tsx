import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../components/Avatar';
import { CATEGORIES } from '../lib/format';
import { useApp } from '../state/AppContext';
import { colors, font, formatRs, radius, shadow, spacing } from '../theme';

export default function NewExpenseScreen() {
  const router = useRouter();
  const { me, users, crew, addExpense } = useApp();

  const [mode, setMode] = useState<'split' | 'personal'>('split');
  const [amountText, setAmountText] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');
  const [paidBy, setPaidBy] = useState<number>(me?.id ?? 1);
  const [showPayer, setShowPayer] = useState(false);
  const defaultParticipants = useMemo(() => {
    const ids = me ? [me.id] : [];
    return new Set([...ids, ...crew.slice(0, 3).map((c) => c.id)]);
  }, [me, crew]);
  const [participants, setParticipants] = useState<Set<number>>(defaultParticipants);

  const amount = parseFloat(amountText) || 0;
  const includedIds = users.filter((u) => participants.has(u.id)).map((u) => u.id);
  const count = Math.max(includedIds.length, 1);
  const perPerson = amount / count;
  const payer = users.find((u) => u.id === paidBy) ?? me;

  const toggleParticipant = (id: number) => {
    setParticipants((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const save = async () => {
    if (amount <= 0) {
      Alert.alert('Enter an amount', 'How much was this expense?');
      return;
    }
    if (mode === 'split' && includedIds.length < 2) {
      Alert.alert('Add people', 'Select at least two people to split with.');
      return;
    }
    await addExpense({
      title: note.trim() || category,
      amount,
      category,
      note: mode === 'split' ? `${payer?.id === me?.id ? 'You' : payer?.name} paid · split ${includedIds.length} ways` : 'Personal expense',
      paidBy: mode === 'split' ? paidBy : me?.id ?? 1,
      type: mode,
      participants: includedIds,
    });
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>New expense</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* mode toggle */}
        <View style={styles.toggle}>
          <Pressable style={[styles.toggleBtn, mode === 'split' && styles.toggleActive]} onPress={() => setMode('split')}>
            <Text style={[styles.toggleText, mode === 'split' && styles.toggleTextActive]}>Split a bill</Text>
          </Pressable>
          <Pressable style={[styles.toggleBtn, mode === 'personal' && styles.toggleActive]} onPress={() => setMode('personal')}>
            <Text style={[styles.toggleText, mode === 'personal' && styles.toggleTextActive]}>Personal</Text>
          </Pressable>
        </View>

        {/* amount */}
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Amount</Text>
          <View style={styles.amountRow}>
            <Text style={styles.rs}>Rs</Text>
            <TextInput
              style={styles.amountInput}
              value={amountText}
              onChangeText={(t) => setAmountText(t.replace(/[^0-9.]/g, ''))}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.mutedOnDark}
              autoFocus
            />
          </View>
          {mode === 'split' ? (
            <View style={styles.chip}>
              <View style={styles.chipDot} />
              <Text style={styles.chipText}>
                Split {includedIds.length} ways · {formatRs(perPerson)} each
              </Text>
            </View>
          ) : null}
        </View>

        {/* category */}
        <Text style={styles.sectionLabel}>Category</Text>
        <View style={styles.catWrap}>
          {CATEGORIES.map((c) => {
            const active = category === c.key;
            return (
              <Pressable key={c.key} style={[styles.cat, active && styles.catActive]} onPress={() => setCategory(c.key)}>
                <Text style={styles.catEmoji}>{c.emoji}</Text>
                <Text style={[styles.catText, active && styles.catTextActive]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* note */}
        <Text style={styles.sectionLabel}>Note</Text>
        <View style={styles.noteRow}>
          <Ionicons name="create-outline" size={18} color={colors.primary} />
          <TextInput
            style={styles.noteInput}
            placeholder="What was it for?"
            placeholderTextColor={colors.textMuted}
            value={note}
            onChangeText={setNote}
          />
        </View>

        {mode === 'split' ? (
          <>
            {/* paid by */}
            <Text style={styles.sectionLabel}>Paid by</Text>
            <Pressable style={styles.paidRow} onPress={() => setShowPayer((s) => !s)}>
              <Avatar initials={payer?.initials} color={payer?.color} size={40} />
              <Text style={styles.paidText}>
                {payer?.id === me?.id ? 'You paid the whole bill' : `${payer?.name} paid the whole bill`}
              </Text>
              <Ionicons name={showPayer ? 'chevron-up' : 'chevron-forward'} size={20} color={colors.textMuted} />
            </Pressable>
            {showPayer ? (
              <View style={styles.payerList}>
                {users.map((u) => (
                  <Pressable
                    key={u.id}
                    style={styles.payerItem}
                    onPress={() => {
                      setPaidBy(u.id);
                      setShowPayer(false);
                    }}
                  >
                    <Avatar initials={u.initials} color={u.color} size={32} />
                    <Text style={styles.payerName}>{u.is_me ? 'You' : u.name}</Text>
                    {u.id === paidBy ? <Ionicons name="checkmark-circle" size={20} color={colors.primary} /> : null}
                  </Pressable>
                ))}
              </View>
            ) : null}

            {/* split with */}
            <Text style={styles.sectionLabel}>Split with</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.splitRow}>
              {users.map((u) => {
                const isSel = participants.has(u.id);
                return (
                  <Pressable key={u.id} style={styles.splitPerson} onPress={() => toggleParticipant(u.id)}>
                    <Avatar initials={u.initials} color={u.color} size={48} selected={isSel} dimmed={!isSel} />
                    <Text style={[styles.splitName, !isSel && { color: colors.textMuted }]}>{u.is_me ? 'You' : u.name.split(' ')[0]}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </>
        ) : null}

        <Pressable style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.9 }]} onPress={save}>
          <Text style={styles.saveText}>{mode === 'split' ? 'Save & split' : 'Save expense'}</Text>
        </Pressable>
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

  toggle: { flexDirection: 'row', backgroundColor: colors.bgSoft, borderRadius: radius.pill, padding: 4 },
  toggleBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.pill, alignItems: 'center' },
  toggleActive: { backgroundColor: colors.card },
  toggleText: { fontWeight: font.bold, color: colors.textMuted, fontSize: 14 },
  toggleTextActive: { color: colors.textOnDark },

  amountCard: { backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing.xl, alignItems: 'center', marginTop: spacing.sm, ...shadow.card },
  amountLabel: { color: colors.mutedOnDark, fontSize: 14 },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  rs: { color: colors.primary, fontSize: 28, fontWeight: font.black },
  amountInput: { color: colors.textOnDark, fontSize: 50, fontWeight: font.black, minWidth: 90, textAlign: 'center', padding: 0 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.cardSoft, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, marginTop: spacing.md },
  chipDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.greenBright },
  chipText: { color: colors.textOnDark, fontSize: 13, fontWeight: font.semibold },

  sectionLabel: { fontSize: 15, fontWeight: font.black, color: colors.text, marginTop: spacing.md },
  catWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cat: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill, ...shadow.card },
  catActive: { backgroundColor: colors.primary },
  catEmoji: { fontSize: 15 },
  catText: { fontWeight: font.bold, color: colors.text, fontSize: 14 },
  catTextActive: { color: '#fff' },

  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: spacing.lg, height: 52, ...shadow.card },
  noteInput: { flex: 1, fontSize: 15, color: colors.text },

  paidRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, ...shadow.card },
  paidText: { flex: 1, fontSize: 15, fontWeight: font.semibold, color: colors.text },
  payerList: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.sm, ...shadow.card },
  payerItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 8, paddingHorizontal: 6 },
  payerName: { flex: 1, fontSize: 15, fontWeight: font.semibold, color: colors.text },

  splitRow: { gap: spacing.md, paddingVertical: 4, paddingRight: spacing.lg },
  splitPerson: { alignItems: 'center', gap: 6, width: 60 },
  splitName: { fontSize: 12, fontWeight: font.semibold, color: colors.text },

  saveBtn: { backgroundColor: colors.primary, borderRadius: radius.md, height: 56, alignItems: 'center', justifyContent: 'center', marginTop: spacing.xl, ...shadow.floating },
  saveText: { color: '#fff', fontSize: 17, fontWeight: font.bold },
});
