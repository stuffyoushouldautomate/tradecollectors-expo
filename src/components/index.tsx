import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, ViewStyle, TextStyle,
} from 'react-native';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../theme';

// ── TC Card Container ──────────────────────────────────────────
export const TCCard: React.FC<{ children: React.ReactNode; style?: ViewStyle }> = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

// ── TC Primary Button ─────────────────────────────────────────
interface TCButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}
export const TCButton: React.FC<TCButtonProps> = ({
  title, onPress, variant = 'primary', size = 'md', disabled, loading, style,
}) => {
  const bgColor = variant === 'primary' ? Colors.accent
    : variant === 'secondary' ? Colors.surface3
    : variant === 'danger' ? Colors.red
    : 'transparent';
  const textColor = variant === 'primary' ? '#000'
    : variant === 'ghost' ? Colors.accent
    : Colors.textPrimary;
  const borderColor = variant === 'ghost' ? Colors.accent : 'transparent';
  const paddingV = size === 'sm' ? 8 : size === 'lg' ? 16 : 12;
  const fontSize = size === 'sm' ? FontSize.sm : size === 'lg' ? FontSize.md : FontSize.base;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[{
        backgroundColor: bgColor,
        borderRadius: Radius.md,
        paddingVertical: paddingV,
        paddingHorizontal: Spacing.lg,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: variant === 'ghost' ? 1.5 : 0,
        borderColor,
        opacity: disabled ? 0.5 : 1,
        ...(variant === 'primary' ? Shadow.accent : {}),
      }, style]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text style={{ color: textColor, fontSize, fontWeight: FontWeight.semibold }}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

// ── Filter Chip ───────────────────────────────────────────────
interface FilterChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}
export const FilterChip: React.FC<FilterChipProps> = ({ label, isSelected, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    style={{
      paddingHorizontal: Spacing.md,
      paddingVertical: 6,
      borderRadius: Radius.full,
      backgroundColor: isSelected ? Colors.accent : Colors.surface2,
      borderWidth: 1,
      borderColor: isSelected ? Colors.accent : Colors.border,
      marginRight: 8,
    }}
  >
    <Text style={{
      color: isSelected ? '#000' : Colors.textSecondary,
      fontSize: FontSize.sm,
      fontWeight: isSelected ? FontWeight.semibold : FontWeight.regular,
    }}>
      {label}
    </Text>
  </TouchableOpacity>
);

// ── Stat Card ─────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string;
  change?: number;
  icon?: string;
  style?: ViewStyle;
}
export const StatCard: React.FC<StatCardProps> = ({ label, value, change, style }) => (
  <TCCard style={{ flex: 1, padding: Spacing.md, ...style } as ViewStyle}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
    {change !== undefined && (
      <Text style={{ color: change >= 0 ? Colors.green : Colors.red, fontSize: FontSize.xs, fontWeight: FontWeight.semibold, marginTop: 2 }}>
        {change >= 0 ? '▲' : '▼'} {Math.abs(change).toFixed(1)}%
      </Text>
    )}
  </TCCard>
);

// ── Grade Badge ───────────────────────────────────────────────
export const GradeBadge: React.FC<{ grade: string; company?: string }> = ({ grade, company }) => {
  const color = grade === '10' || grade === '9.5' ? Colors.accent
    : grade === '9' ? Colors.blue
    : grade === '8' ? Colors.orange
    : Colors.textSecondary;
  return (
    <View style={{ backgroundColor: color + '22', borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: color }}>
      <Text style={{ color, fontSize: FontSize.xs, fontWeight: FontWeight.bold }}>
        {company ? `${company} ${grade}` : grade}
      </Text>
    </View>
  );
};

// ── Deal Status Badge ─────────────────────────────────────────
export const DealStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, { label: string; color: string }> = {
    submitted:   { label: 'Submitted',   color: Colors.textSecondary },
    reviewing:   { label: 'Reviewing',   color: Colors.orange },
    offer_sent:  { label: 'Offer Sent',  color: Colors.blue },
    accepted:    { label: 'Accepted',    color: Colors.green },
    declined:    { label: 'Declined',    color: Colors.red },
    completed:   { label: 'Completed',   color: Colors.accent },
  };
  const { label, color } = map[status] || { label: status, color: Colors.textSecondary };
  return (
    <View style={{ backgroundColor: color + '22', borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: color }}>
      <Text style={{ color, fontSize: FontSize.xs, fontWeight: FontWeight.semibold }}>{label}</Text>
    </View>
  );
};

// ── Section Header ────────────────────────────────────────────
interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}
export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, actionLabel, onAction }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {actionLabel && (
      <TouchableOpacity onPress={onAction}>
        <Text style={{ color: Colors.accent, fontSize: FontSize.sm, fontWeight: FontWeight.semibold }}>{actionLabel}</Text>
      </TouchableOpacity>
    )}
  </View>
);

// ── TC Logo ───────────────────────────────────────────────────
export const TCLogo: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <View style={{
      width: size, height: size, borderRadius: size * 0.25,
      backgroundColor: Colors.accent,
      alignItems: 'center', justifyContent: 'center',
    }}>
      <Text style={{ color: '#000', fontSize: size * 0.5, fontWeight: FontWeight.heavy }}>TC</Text>
    </View>
    <Text style={{ color: Colors.textPrimary, fontSize: size * 0.65, fontWeight: FontWeight.heavy, letterSpacing: -0.5 }}>
      Trade<Text style={{ color: Colors.accent }}>Collectors</Text>
    </Text>
  </View>
);

// ── Empty State ───────────────────────────────────────────────
export const EmptyState: React.FC<{ icon: string; title: string; subtitle?: string }> = ({ icon, title, subtitle }) => (
  <View style={{ alignItems: 'center', padding: Spacing.xxl }}>
    <Text style={{ fontSize: 48, marginBottom: Spacing.md }}>{icon}</Text>
    <Text style={{ color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.semibold, textAlign: 'center' }}>{title}</Text>
    {subtitle && <Text style={{ color: Colors.textSecondary, fontSize: FontSize.base, textAlign: 'center', marginTop: 8 }}>{subtitle}</Text>}
  </View>
);

// ── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadow.sm,
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  statValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
});
