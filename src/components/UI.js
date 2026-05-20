import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZE, SHADOW } from '../theme/theme';

export function PrimaryButton({ title, onPress, variant = 'primary', disabled, style }) {
  const isPrimary = variant === 'primary';
  const isGhost = variant === 'ghost';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      style={[
        styles.btn,
        isPrimary && styles.btnPrimary,
        isGhost && styles.btnGhost,
        disabled && styles.btnDisabled,
        style,
      ]}
    >
      <Text style={[styles.btnText, isPrimary && styles.btnTextPrimary, isGhost && styles.btnTextGhost]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function ProgressBar({ value, max, label }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <View style={styles.progressWrap}>
      {label && (
        <View style={styles.progressLabelRow}>
          <Text style={styles.progressLabel}>{label}</Text>
          <Text style={styles.progressValue}>{value} / {max}</Text>
        </View>
      )}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: pct + '%' }]} />
      </View>
    </View>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.soft,
  },
  btnPrimary: { backgroundColor: COLORS.emerald },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 2, borderColor: COLORS.emerald },
  btnDisabled: { opacity: 0.45 },
  btnText: { fontSize: FONT_SIZE.md, fontWeight: '700' },
  btnTextPrimary: { color: '#FFFFFF' },
  btnTextGhost: { color: COLORS.emerald },
  progressWrap: { width: '100%' },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.xs },
  progressLabel: { color: COLORS.textMuted, fontSize: FONT_SIZE.sm, fontWeight: '600' },
  progressValue: { color: COLORS.emerald, fontSize: FONT_SIZE.sm, fontWeight: '700' },
  progressTrack: { height: 12, backgroundColor: COLORS.bgElevated, borderRadius: RADIUS.pill, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.emerald, borderRadius: RADIUS.pill },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.border,
    ...SHADOW.card,
  },
  sectionTitle: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: SPACING.sm,
  },
});
