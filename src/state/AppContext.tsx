import { useSQLiteContext } from 'expo-sqlite';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type User = {
  id: number;
  name: string;
  initials: string;
  color: string;
  is_me: number;
};

export type Share = { user_id: number; share: number };

export type Expense = {
  id: number;
  title: string;
  amount: number;
  category: string;
  note: string | null;
  paid_by: number;
  type: 'split' | 'personal';
  date: string;
  shares: Share[];
};

export type Balances = {
  net: number;
  owed: number;
  owe: number;
  perFriend: Record<number, number>;
};

export type ActivityItem = {
  id: number;
  title: string;
  subtitle: string;
  category: string;
  date: string;
  displayAmount: number; // signed, relative to me
  kind: 'owed' | 'owe' | 'personal';
  payer: User;
};

type NewExpenseInput = {
  title: string;
  amount: number;
  category: string;
  note?: string | null;
  paidBy: number;
  type: 'split' | 'personal';
  participants: number[]; // for split; ignored for personal
  shares?: Record<number, number>; // optional explicit per-user share (percentages)
};

type Ctx = {
  loading: boolean;
  authed: boolean;
  me: User | null;
  users: User[];
  crew: User[];
  expenses: Expense[];
  balances: Balances;
  activity: ActivityItem[];
  settings: Record<string, string>;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  addExpense: (input: NewExpenseInput) => Promise<void>;
  addCrew: (name: string) => Promise<void>;
  deleteExpense: (id: number) => Promise<void>;
  setSetting: (key: string, value: string) => Promise<void>;
  reload: () => Promise<void>;
};

const AppContext = createContext<Ctx | null>(null);

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

const PALETTE = ['#C2570F', '#7A3E1E', '#E7A82B', '#9A4B12', '#B5713A', '#5E4632', '#C8553A', '#8A6D3B'];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});

  const reload = useCallback(async () => {
    const u = await db.getAllAsync<User>('SELECT * FROM users ORDER BY is_me DESC, id ASC');
    const ex = await db.getAllAsync<Omit<Expense, 'shares'>>('SELECT * FROM expenses ORDER BY date DESC, id DESC');
    const sh = await db.getAllAsync<{ expense_id: number; user_id: number; share: number }>(
      'SELECT expense_id, user_id, share FROM expense_shares',
    );
    const set = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings');

    const byExpense: Record<number, Share[]> = {};
    for (const s of sh) {
      (byExpense[s.expense_id] ||= []).push({ user_id: s.user_id, share: s.share });
    }
    const withShares: Expense[] = ex.map((e) => ({ ...e, shares: byExpense[e.id] || [] }));

    setUsers(u);
    setExpenses(withShares);
    setSettings(Object.fromEntries(set.map((r) => [r.key, r.value])));
    setLoading(false);
  }, [db]);

  useEffect(() => {
    reload();
  }, [reload]);

  const me = useMemo(() => users.find((u) => u.is_me === 1) ?? null, [users]);
  const crew = useMemo(() => users.filter((u) => u.is_me !== 1), [users]);

  const balances = useMemo<Balances>(() => {
    const perFriend: Record<number, number> = {};
    if (!me) return { net: 0, owed: 0, owe: 0, perFriend };
    for (const e of expenses) {
      if (e.type !== 'split') continue;
      for (const s of e.shares) {
        if (s.user_id === e.paid_by) continue; // payer doesn't owe themselves
        if (e.paid_by === me.id) {
          perFriend[s.user_id] = (perFriend[s.user_id] || 0) + s.share; // they owe me
        } else if (s.user_id === me.id) {
          perFriend[e.paid_by] = (perFriend[e.paid_by] || 0) - s.share; // I owe payer
        }
      }
    }
    let owed = 0;
    let owe = 0;
    for (const v of Object.values(perFriend)) {
      if (v > 0) owed += v;
      else owe += -v;
    }
    return { net: owed - owe, owed, owe, perFriend };
  }, [expenses, me]);

  const activity = useMemo<ActivityItem[]>(() => {
    if (!me) return [];
    const userMap = new Map(users.map((u) => [u.id, u]));
    return expenses.map((e) => {
      const payer = userMap.get(e.paid_by) ?? me;
      const myShare = e.shares.find((s) => s.user_id === me.id)?.share ?? 0;
      const othersShare = e.shares.filter((s) => s.user_id !== me.id).reduce((a, s) => a + s.share, 0);
      let displayAmount = 0;
      let kind: ActivityItem['kind'] = 'personal';
      let subtitle = '';
      if (e.type === 'personal') {
        displayAmount = -e.amount;
        kind = 'personal';
        subtitle = `Personal · ${e.category}`;
      } else if (e.paid_by === me.id) {
        displayAmount = othersShare; // others owe me
        kind = 'owed';
        subtitle = e.note || `You paid · split ${e.shares.length} ways`;
      } else {
        displayAmount = -myShare; // I owe payer
        kind = 'owe';
        subtitle = e.note || `${payer.name} paid · split ${e.shares.length} ways`;
      }
      return { id: e.id, title: e.title, subtitle, category: e.category, date: e.date, displayAmount, kind, payer };
    });
  }, [expenses, users, me]);

  const login = useCallback(async () => {
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', 'authed', '1');
    await reload();
  }, [db, reload]);

  const logout = useCallback(async () => {
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', 'authed', '0');
    await reload();
  }, [db, reload]);

  const setSetting = useCallback(
    async (key: string, value: string) => {
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
      await reload();
    },
    [db, reload],
  );

  const addExpense = useCallback(
    async (input: NewExpenseInput) => {
      const res = await db.runAsync(
        'INSERT INTO expenses (title, amount, category, note, paid_by, type, date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        input.title.trim() || 'Untitled',
        input.amount,
        input.category,
        input.note ?? null,
        input.paidBy,
        input.type,
        new Date().toISOString(),
      );
      const expenseId = res.lastInsertRowId;

      if (input.type === 'personal') {
        await db.runAsync('INSERT INTO expense_shares (expense_id, user_id, share) VALUES (?, ?, ?)', expenseId, input.paidBy, input.amount);
      } else {
        const parts = input.participants.length ? input.participants : [input.paidBy];
        if (input.shares) {
          for (const uid of parts) {
            await db.runAsync('INSERT INTO expense_shares (expense_id, user_id, share) VALUES (?, ?, ?)', expenseId, uid, input.shares[uid] ?? 0);
          }
        } else {
          const each = input.amount / parts.length;
          for (const uid of parts) {
            await db.runAsync('INSERT INTO expense_shares (expense_id, user_id, share) VALUES (?, ?, ?)', expenseId, uid, each);
          }
        }
      }
      await reload();
    },
    [db, reload],
  );

  const addCrew = useCallback(
    async (name: string) => {
      const initials = initialsFromName(name);
      const color = PALETTE[users.length % PALETTE.length];
      await db.runAsync('INSERT INTO users (name, initials, color, is_me) VALUES (?, ?, ?, 0)', name.trim(), initials, color);
      await reload();
    },
    [db, reload, users.length],
  );

  const deleteExpense = useCallback(
    async (id: number) => {
      await db.runAsync('DELETE FROM expenses WHERE id = ?', id);
      await reload();
    },
    [db, reload],
  );

  const value: Ctx = {
    loading,
    authed: settings.authed === '1',
    me,
    users,
    crew,
    expenses,
    balances,
    activity,
    settings,
    login,
    logout,
    addExpense,
    addCrew,
    deleteExpense,
    setSetting,
    reload,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
