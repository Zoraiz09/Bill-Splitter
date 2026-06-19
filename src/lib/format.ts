import { Ionicons } from '@expo/vector-icons';

type IconName = keyof typeof Ionicons.glyphMap;

const CATEGORY_ICON: Record<string, IconName> = {
  Food: 'fast-food-outline',
  Transit: 'car-outline',
  Fun: 'game-controller-outline',
  Home: 'home-outline',
  Groceries: 'cart-outline',
};

export function categoryIcon(category: string): IconName {
  return CATEGORY_ICON[category] ?? 'receipt-outline';
}

export const CATEGORIES: { key: string; label: string; emoji: string }[] = [
  { key: 'Food', label: 'Food', emoji: '🍔' },
  { key: 'Transit', label: 'Transit', emoji: '🚕' },
  { key: 'Fun', label: 'Fun', emoji: '🎮' },
  { key: 'Home', label: 'Home', emoji: '🏠' },
  { key: 'Groceries', label: 'Groceries', emoji: '🛒' },
];

/** "Today" / "Yesterday" / "3d ago" / "12 May". */
export function relativeDay(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(d)) / 86400000);
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
}

export const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
