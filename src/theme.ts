/**
 * Tally design tokens — warm, earthy palette pulled from the app mockups.
 */
export const colors = {
  bg: '#F3ECDC', // app cream background
  bgSoft: '#EFE7D4',
  surface: '#FFFFFF',
  surfaceSoft: '#FBF7EE',

  // dark brown cards / hero panels
  card: '#2A1F17',
  cardSoft: '#3A2C20',
  cardLine: '#473628',

  // burnt-orange accent
  primary: '#C2570F',
  primaryDark: '#A8480B',
  primarySoft: '#F2D9C2',

  amber: '#E7A82B',
  amberSoft: '#F6E2B0',

  green: '#7F9A1E', // "you're owed" / positive
  greenBright: '#A9C23F',
  red: '#C8553A', // "you owe" / negative

  text: '#2A1F17',
  textMuted: '#9A8B76',
  textOnDark: '#F6EFE2',
  mutedOnDark: '#B7A88F',

  border: '#E7DDC8',
  borderSoft: '#EFE7D6',
  inputBg: '#FFFFFF',
} as const;

/** Avatar background palette, cycled by index. */
export const avatarColors = [
  '#C2570F',
  '#7A3E1E',
  '#E7A82B',
  '#9A4B12',
  '#B5713A',
  '#5E4632',
  '#C8553A',
  '#8A6D3B',
];

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
};

export const font = {
  // system rounded-ish stack; heavy weights approximate the mockup display face
  black: '800' as const,
  bold: '700' as const,
  semibold: '600' as const,
  medium: '500' as const,
  regular: '400' as const,
};

export const shadow = {
  card: {
    shadowColor: '#3A2C20',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  floating: {
    shadowColor: '#C2570F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
};

/** Format a number as "Rs 12,800". */
export function formatRs(n: number, withSign = false): string {
  const rounded = Math.round(Math.abs(n));
  const grouped = rounded.toLocaleString('en-US');
  const sign = withSign ? (n > 0 ? '+' : n < 0 ? '-' : '') : n < 0 ? '-' : '';
  return `${sign}Rs ${grouped}`;
}

/** Compact format: 28600 -> "28.6k". */
export function formatRsCompact(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1000) {
    const k = abs / 1000;
    const str = k >= 100 ? Math.round(k).toString() : k.toFixed(1).replace(/\.0$/, '');
    return `${n < 0 ? '-' : ''}Rs ${str}k`;
  }
  return formatRs(n);
}
