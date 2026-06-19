# Tally — Bill Splitter

A fully interactive bill-splitting app built with **Expo SDK 56** (React Native 0.85 / React 19),
**Expo Router** for navigation, and **expo-sqlite** for a local on-device database. Everything you
do — adding bills, splitting, settling up, adding friends — is persisted to SQLite and the whole UI
reacts to it.

## Run it

```bash
npm install        # already installed
npx expo start     # then press: a = Android, i = iOS, or scan the QR with Expo Go
```

> The local database (`tally.db`) lives on the device. It is created and seeded automatically on
> first launch. Web is not a supported target because `expo-sqlite` needs WASM there — use a
> device, simulator, or Expo Go.

First launch starts on the **login** screen (any email + password logs you in — auth state is
stored locally). Use **Log out** on the Profile tab to return to it.

## Screens & features (all wired to the database)

| Screen | What works |
| --- | --- |
| **Login** | Email/password sign-in, show/hide password, Google/Apple, login ⇄ create-account toggle, forgot-password. Auth persists in SQLite. |
| **Home** | Live net balance, you're-owed / you-owe, crew avatars with per-friend balances, recent activity — all computed from real expenses. Quick actions, notifications. |
| **New expense** (＋ FAB) | Split-a-bill / Personal modes, amount, category chips, note, payer picker, choose who to split with → writes an expense + per-person shares. |
| **Split** | Total + Friends/Percentages modes, tap to include people, live per-person amount, percentage validation, saves a split. |
| **Insights** | Computed monthly bar chart, % change vs last month, budget progress, avg/bill, bills & people counts, category breakdown. All/Personal/Splits filters + this-month/all-time toggle. |
| **Profile** | Identity card with live stats, payment methods, notifications, invite, help, menu, and log out. |
| **Crew** (modal) | Add friends, see who owes whom, and **settle up** (records a balancing transaction). |
| **Notifications** (modal) | Activity-derived feed with mark-all-read. |

## Architecture

```
src/
  app/                      # Expo Router routes (file-based)
    _layout.tsx             # SQLiteProvider + AppProvider + auth gate
    login.tsx
    (tabs)/                 # bottom-tab group + custom tab bar with center FAB
      _layout.tsx
      index.tsx             # Home
      split.tsx
      insights.tsx
      profile.tsx
    new-expense.tsx         # modal
    crew.tsx                # modal
    notifications.tsx       # modal
  db/database.ts            # schema, migration (PRAGMA user_version), demo seed
  state/AppContext.tsx      # data layer: queries, balance math, actions, reactivity
  components/Avatar.tsx
  lib/format.ts             # category icons, date + currency helpers
  theme.ts                  # design tokens (colors/spacing/typography)
```

### Database

- `users` — the crew (id 1 is "me"), with name, initials, colour.
- `expenses` — title, amount, category, note, payer, type (`split`/`personal`), date.
- `expense_shares` — per-user share of each expense (this drives all balance math).
- `settings` — auth flag, monthly budget, profile handle, etc.

Balances are derived in `AppContext`: for every split share, the participant owes the payer; netting
those per friend gives the "you're owed / you owe" figures shown across the app. The seed data is
tuned so the dashboard opens on the design's numbers (net **+Rs 18,400**, owed **Rs 28,600**, owe
**Rs 10,200**).
