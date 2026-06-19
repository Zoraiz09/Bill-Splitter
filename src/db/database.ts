import type { SQLiteDatabase } from 'expo-sqlite';
import { avatarColors } from '../theme';

export const DB_NAME = 'tally.db';
const SCHEMA_VERSION = 1;

/**
 * Runs once when the SQLiteProvider mounts. Creates tables, runs migrations
 * and seeds demo data on first launch so the dashboard matches the design.
 */
export async function migrateDb(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  if (version < 1) {
    await db.execAsync(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        initials TEXT NOT NULL,
        color TEXT NOT NULL,
        is_me INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        amount REAL NOT NULL,
        category TEXT NOT NULL DEFAULT 'Food',
        note TEXT,
        paid_by INTEGER NOT NULL,
        type TEXT NOT NULL DEFAULT 'split',
        date TEXT NOT NULL,
        FOREIGN KEY (paid_by) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE expense_shares (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        expense_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        share REAL NOT NULL,
        FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE settings (
        key TEXT PRIMARY KEY,
        value TEXT
      );

      CREATE INDEX idx_shares_expense ON expense_shares(expense_id);
      CREATE INDEX idx_shares_user ON expense_shares(user_id);
      CREATE INDEX idx_expenses_paidby ON expenses(paid_by);
    `);
    version = 1;
  }

  await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);

  // Seed only when the DB is empty.
  const userCount = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM users');
  if ((userCount?.c ?? 0) === 0) {
    await seed(db);
  }
}

function iso(daysAgo: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

function isoMonthsAgo(months: number, day = 12): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setMonth(d.getMonth() - months, day);
  return d.toISOString();
}

async function seed(db: SQLiteDatabase): Promise<void> {
  // --- crew (id 1 is "me") ---
  const crew: [string, string][] = [
    ['Zain Malik', 'Z'], // 1 = me
    ['Ayesha', 'AY'], // 2
    ['Bilal', 'BL'], // 3
    ['Hira', 'HR'], // 4
    ['Daniyal', 'DN'], // 5
    ['Zara', 'ZR'], // 6
    ['Usman', 'US'], // 7
  ];
  for (let i = 0; i < crew.length; i++) {
    const [name, initials] = crew[i];
    await db.runAsync(
      'INSERT INTO users (name, initials, color, is_me) VALUES (?, ?, ?, ?)',
      name,
      initials,
      avatarColors[i % avatarColors.length],
      i === 0 ? 1 : 0,
    );
  }

  // helper: insert a split expense shared equally among participant ids
  async function addSplit(
    title: string,
    amount: number,
    category: string,
    note: string | null,
    paidBy: number,
    participants: number[],
    date: string,
  ) {
    const res = await db.runAsync(
      'INSERT INTO expenses (title, amount, category, note, paid_by, type, date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      title,
      amount,
      category,
      note,
      paidBy,
      'split',
      date,
    );
    const expenseId = res.lastInsertRowId;
    const share = amount / participants.length;
    for (const uid of participants) {
      await db.runAsync(
        'INSERT INTO expense_shares (expense_id, user_id, share) VALUES (?, ?, ?)',
        expenseId,
        uid,
        share,
      );
    }
  }

  async function addPersonal(title: string, amount: number, category: string, date: string) {
    const res = await db.runAsync(
      'INSERT INTO expenses (title, amount, category, note, paid_by, type, date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      title,
      amount,
      category,
      'Personal expense',
      1,
      'personal',
      date,
    );
    await db.runAsync('INSERT INTO expense_shares (expense_id, user_id, share) VALUES (?, ?, ?)', res.lastInsertRowId, 1, amount);
  }

  // --- balance-defining expenses (this month) ---
  // owed: Ayesha +2800, Hira +4200, Daniyal +4200, Usman +17400  => 28,600
  // owe:  Bilal -1200, Zara -9000                                 => 10,200  (net +18,400)
  await addSplit('Dinner at Kolachi', 8400, 'Food', 'You paid · split 4 ways', 1, [1, 2, 4, 5], iso(0));
  await addSplit('Coffee run', 1400, 'Food', 'You paid · split 2 ways', 1, [1, 2], iso(2));
  await addSplit('Movie night', 4200, 'Fun', 'You paid · split 2 ways', 1, [1, 4], iso(3));
  await addSplit('Weekly groceries', 4200, 'Groceries', 'You paid · split 2 ways', 1, [1, 5], iso(4));
  await addSplit('Hunza road trip', 20000, 'Transit', 'You paid · split 2 ways', 1, [1, 7], iso(6));
  await addSplit('Apartment deposit', 14800, 'Home', 'You paid · split 2 ways', 1, [1, 7], iso(9));
  await addSplit('Cab to airport', 2400, 'Transit', 'Bilal paid · split 2 ways', 3, [3, 1], iso(5));
  await addSplit('Beach house rent', 18000, 'Home', 'Zara paid · split 2 ways', 6, [6, 1], iso(8));

  // --- extra history for the insights chart (previous months) ---
  await addPersonal('Phone bill', 3500, 'Home', isoMonthsAgo(1, 4));
  await addPersonal('Gym membership', 6000, 'Fun', isoMonthsAgo(1, 18));
  await addSplit('Birthday dinner', 9000, 'Food', 'Split 3 ways', 1, [1, 2, 4], isoMonthsAgo(1, 22));
  await addPersonal('Groceries', 7200, 'Groceries', isoMonthsAgo(2, 9));
  await addSplit('Weekend trip', 16000, 'Transit', 'Split 4 ways', 1, [1, 3, 5, 7], isoMonthsAgo(2, 20));
  await addPersonal('New headphones', 12000, 'Fun', isoMonthsAgo(3, 14));
  await addPersonal('Electricity', 4800, 'Home', isoMonthsAgo(3, 28));
  await addSplit('Office lunch', 6400, 'Food', 'Split 4 ways', 1, [1, 2, 3, 4], isoMonthsAgo(4, 11));

  // --- settings ---
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', 'monthly_budget', '120000');
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', 'authed', '0');
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', 'joined_year', '2024');
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', 'handle', '@zain.malik');
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', 'notif_count', '3');
}
