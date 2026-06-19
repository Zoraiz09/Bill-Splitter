import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../components/Avatar';
import { useApp } from '../state/AppContext';
import { colors, font, formatRs, radius, shadow, spacing } from '../theme';

export default function CrewScreen() {
  const router = useRouter();
  const { me, crew, balances, addCrew, addExpense } = useApp();
  const [name, setName] = useState('');

  const add = async () => {
    if (!name.trim()) {
      Alert.alert('Enter a name', 'Type your friend’s name to add them.');
      return;
    }
    await addCrew(name);
    setName('');
  };

  const settle = (friendId: number, net: number) => {
    if (!me || net === 0) return;
    const friend = crew.find((c) => c.id === friendId);
    Alert.alert('Settle up', `Record a settlement with ${friend?.name} for ${formatRs(Math.abs(net))}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Settle',
        onPress: async () => {
          if (net > 0) {
            // they owe me -> they pay me back
            await addExpense({ title: 'Settle up', amount: net, category: 'Home', note: `Settled up with ${friend?.name}`, paidBy: friendId, type: 'split', participants: [friendId, me.id], shares: { [friendId]: 0, [me.id]: net } });
          } else {
            // I owe them -> I pay them back
            await addExpense({ title: 'Settle up', amount: -net, category: 'Home', note: `Settled up with ${friend?.name}`, paidBy: me.id, type: 'split', participants: [me.id, friendId], shares: { [me.id]: 0, [friendId]: -net } });
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Your crew</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>Add someone</Text>
        <View style={styles.addRow}>
          <Ionicons name="person-add-outline" size={18} color={colors.primary} />
          <TextInput style={styles.input} placeholder="Friend’s name" placeholderTextColor={colors.textMuted} value={name} onChangeText={setName} onSubmitEditing={add} returnKeyType="done" />
          <Pressable style={styles.addBtn} onPress={add}>
            <Text style={styles.addBtnText}>Add</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionLabel}>{crew.length} friends</Text>
        <View style={{ gap: spacing.md }}>
          {crew.map((c) => {
            const net = balances.perFriend[c.id] || 0;
            return (
              <View key={c.id} style={styles.row}>
                <Avatar initials={c.initials} color={c.color} size={48} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowName}>{c.name}</Text>
                  <Text style={[styles.rowSub, { color: net > 0 ? colors.green : net < 0 ? colors.red : colors.textMuted }]}>
                    {net > 0 ? `owes you ${formatRs(net)}` : net < 0 ? `you owe ${formatRs(-net)}` : 'all settled up'}
                  </Text>
                </View>
                {net !== 0 ? (
                  <Pressable style={styles.settleBtn} onPress={() => settle(c.id, net)}>
                    <Text style={styles.settleText}>Settle</Text>
                  </Pressable>
                ) : (
                  <Ionicons name="checkmark-circle" size={22} color={colors.green} />
                )}
              </View>
            );
          })}
        </View>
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

  sectionLabel: { fontSize: 15, fontWeight: font.black, color: colors.text, marginTop: spacing.md },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: spacing.lg, height: 54, ...shadow.card },
  input: { flex: 1, fontSize: 15, color: colors.text },
  addBtn: { backgroundColor: colors.primary, borderRadius: radius.sm, paddingHorizontal: 16, paddingVertical: 8 },
  addBtnText: { color: '#fff', fontWeight: font.bold },

  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, ...shadow.card },
  rowName: { fontSize: 16, fontWeight: font.bold, color: colors.text },
  rowSub: { fontSize: 13, fontWeight: font.semibold, marginTop: 2 },
  settleBtn: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 9 },
  settleText: { color: colors.primaryDark, fontWeight: font.bold, fontSize: 13 },
});
