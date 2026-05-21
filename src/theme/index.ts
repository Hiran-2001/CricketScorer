import { StyleSheet } from 'react-native';

export const Colors = {
  // Background layers
  bg0: '#0a0e1a',          // deepest background
  bg1: '#111827',          // card background
  bg2: '#1a2235',          // elevated card
  bg3: '#243049',          // input / subtle panel

  // Brand
  primary: '#00e5a0',       // cricket green (neon)
  primaryDark: '#00b37d',
  primaryMuted: 'rgba(0,229,160,0.15)',

  // Accent
  accent: '#f59e0b',        // amber / gold
  accentMuted: 'rgba(245,158,11,0.15)',

  // Danger
  danger: '#ef4444',
  dangerMuted: 'rgba(239,68,68,0.15)',

  // Info
  info: '#3b82f6',
  infoMuted: 'rgba(59,130,246,0.15)',

  // Text
  text1: '#f1f5f9',         // primary text
  text2: '#94a3b8',         // secondary text
  text3: '#475569',         // muted text

  // Borders
  border: 'rgba(255,255,255,0.08)',
  borderBright: 'rgba(0,229,160,0.3)',

  // Status
  wide: '#f97316',
  noBall: '#a855f7',
  wicket: '#ef4444',
  four: '#3b82f6',
  six: '#f59e0b',
};

export const Typography = {
  // Font families – using system fonts as fallback
  displayFont: 'Georgia',
  bodyFont: 'System',

  // Sizes
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  jumbo: 64,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 999,
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  glow: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
  },
};

export const GlobalStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg0,
  },
  card: {
    backgroundColor: Colors.bg1,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.base,
    ...Shadows.card,
  },
  cardElevated: {
    backgroundColor: Colors.bg2,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.base,
    ...Shadows.card,
  },
  input: {
    backgroundColor: Colors.bg3,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    color: Colors.text1,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    fontSize: Typography.base,
  },
  label: {
    color: Colors.text2,
    fontSize: Typography.sm,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: Spacing.xs,
  },
  h1: {
    color: Colors.text1,
    fontSize: Typography.xxl,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  h2: {
    color: Colors.text1,
    fontSize: Typography.xl,
    fontWeight: '700',
  },
  h3: {
    color: Colors.text1,
    fontSize: Typography.md,
    fontWeight: '600',
  },
  body: {
    color: Colors.text1,
    fontSize: Typography.base,
  },
  muted: {
    color: Colors.text2,
    fontSize: Typography.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex1: {
    flex: 1,
  },
});