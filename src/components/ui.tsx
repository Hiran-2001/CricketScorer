import React from 'react';
import {
  TouchableOpacity,
  Text,
  TextInput,
  View,
  StyleSheet,
  ActivityIndicator,
  TextInputProps,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../theme';

// ─── CButton ────────────────────────────────────────────────────────────────

interface CButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  fullWidth?: boolean;
}

const buttonVariants = {
  primary: { bg: Colors.primary, text: '#0a0e1a', border: Colors.primary },
  secondary: { bg: Colors.bg3, text: Colors.text1, border: Colors.border },
  danger: { bg: Colors.dangerMuted, text: Colors.danger, border: Colors.danger },
  ghost: { bg: 'transparent', text: Colors.text2, border: Colors.border },
  accent: { bg: Colors.accentMuted, text: Colors.accent, border: Colors.accent },
};

const buttonSizes = {
  sm: { py: 8, px: 14, fontSize: Typography.sm, radius: Radius.sm },
  md: { py: 12, px: 20, fontSize: Typography.base, radius: Radius.md },
  lg: { py: 16, px: 28, fontSize: Typography.md, radius: Radius.md },
};

export function CButton({
  label, onPress, variant = 'primary', size = 'md',
  disabled, loading, icon, style, fullWidth,
}: CButtonProps) {
  const v = buttonVariants[variant];
  const s = buttonSizes[size];
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[
        {
          backgroundColor: v.bg,
          borderRadius: s.radius,
          borderWidth: 1,
          borderColor: v.border,
          paddingVertical: s.py,
          paddingHorizontal: s.px,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.5 : 1,
          ...(fullWidth ? { width: '100%' } : {}),
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.text} />
      ) : (
        <>
          {icon && <View style={{ marginRight: 6 }}>{icon}</View>}
          <Text style={{ color: v.text, fontSize: s.fontSize, fontWeight: '700', letterSpacing: 0.2 }}>
            {label}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

// ─── RunButton ───────────────────────────────────────────────────────────────

interface RunButtonProps {
  runs: number | string;
  onPress: () => void;
  color?: string;
  bgColor?: string;
  borderColor?: string;
  size?: number;
}

export function RunButton({ runs, onPress, color = Colors.text1, bgColor = Colors.bg3, borderColor = Colors.border, size = 64 }: RunButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bgColor,
        borderWidth: 2,
        borderColor,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color, fontSize: Typography.lg, fontWeight: '800' }}>
        {runs}
      </Text>
    </TouchableOpacity>
  );
}

// ─── CInput ──────────────────────────────────────────────────────────────────

interface CInputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export function CInput({ label, error, containerStyle, style, ...rest }: CInputProps) {
  return (
    <View style={[{ marginBottom: Spacing.md }, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        placeholderTextColor={Colors.text3}
        style={[styles.input, error ? styles.inputError : {}, style as TextStyle]}
        {...rest}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

// ─── Badge ───────────────────────────────────────────────────────────────────

interface BadgeProps {
  label: string;
  color?: string;
  bgColor?: string;
  style?: ViewStyle;
}

export function Badge({ label, color = Colors.text2, bgColor = Colors.bg3, style }: BadgeProps) {
  return (
    <View style={[{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: bgColor }, style]}>
      <Text style={{ color, fontSize: Typography.xs, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' }}>
        {label}
      </Text>
    </View>
  );
}

// ─── SectionHeader ───────────────────────────────────────────────────────────

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  style?: ViewStyle;
}

export function SectionHeader({ title, subtitle, right, style }: SectionHeaderProps) {
  return (
    <View style={[{ marginBottom: Spacing.md }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ color: Colors.text2, fontSize: Typography.xs, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' }}>
            {title}
          </Text>
          {subtitle && <Text style={{ color: Colors.text3, fontSize: Typography.xs, marginTop: 2 }}>{subtitle}</Text>}
        </View>
        {right}
      </View>
      <View style={{ height: 1, backgroundColor: Colors.border, marginTop: 8 }} />
    </View>
  );
}

// ─── Chip (selectable tag) ───────────────────────────────────────────────────

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
}

export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: Radius.full,
        borderWidth: 1.5,
        borderColor: selected ? Colors.primary : Colors.border,
        backgroundColor: selected ? Colors.primaryMuted : Colors.bg3,
        marginRight: 8,
        marginBottom: 8,
      }}
    >
      <Text style={{
        color: selected ? Colors.primary : Colors.text2,
        fontSize: Typography.sm,
        fontWeight: '600',
      }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Divider ─────────────────────────────────────────────────────────────────

export function Divider({ style }: { style?: ViewStyle }) {
  return <View style={[{ height: 1, backgroundColor: Colors.border, marginVertical: Spacing.md }, style]} />;
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  label: {
    color: Colors.text2,
    fontSize: Typography.xs,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.bg3,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    color: Colors.text1,
    paddingHorizontal: Spacing.base,
    paddingVertical: 13,
    fontSize: Typography.base,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  errorText: {
    color: Colors.danger,
    fontSize: Typography.xs,
    marginTop: 4,
  },
});