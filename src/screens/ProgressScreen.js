import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ESMAUL_HUSNA, TOTAL_NAMES } from '../data/esmaulHusna';
import { COLORS, SPACING, RADIUS, FONT_SIZE } from '../theme/theme';
import { ProgressBar } from '../components/UI';
import { getLearnedIds, toggleLearned } from '../storage/storage';

export default function ProgressScreen() {
  const [learnedIds, setLearnedIds] = useState([]);
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLearnedIds(await getLearnedIds());
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleToggle = async (id) => {
    const next = await toggleLearned(id);
    setLearnedIds(next);
  };

  const filtered = ESMAUL_HUSNA.filter((n) => {
    if (filter === 'learned') return learnedIds.includes(n.id);
    if (filter === 'unlearned') return !learnedIds.includes(n.id);
    return true;
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ProgressBar value={learnedIds.length} max={TOTAL_NAMES} label="Öğrenildi" />
        <View style={styles.filterRow}>
          {[
            { key: 'all', label: '🌟 Tümü' },
            { key: 'learned', label: '✅ Öğrenilen' },
            { key: 'unlearned', label: '📖 Kalan' },
          ].map((f) => (
            <TouchableOpacity
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
            >
              <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: SPACING.md, paddingTop: SPACING.sm }}
        renderItem={({ item }) => {
          const isLearned = learnedIds.includes(item.id);
          return (
            <TouchableOpacity
              style={[styles.row, isLearned && styles.rowLearned]}
              onPress={() => handleToggle(item.id)}
              activeOpacity={0.75}
            >
              <View style={[styles.idBadge, isLearned && styles.idBadgeLearned]}>
                <Text style={[styles.rowId, isLearned && { color: '#fff' }]}>{item.id}</Text>
              </View>
              <View style={styles.rowMain}>
                <Text style={styles.rowArabic}>{item.arabic}</Text>
                <View style={styles.rowMeta}>
                  <Text style={styles.rowLatin}>{item.latin}</Text>
                  <Text style={styles.rowMeaning}> · {item.meaning}</Text>
                </View>
              </View>
              <View style={[styles.checkbox, isLearned && styles.checkboxOn]}>
                {isLearned && <Text style={styles.checkmark}>✓</Text>}
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { padding: SPACING.md, paddingTop: SPACING.lg, borderBottomWidth: 2, borderBottomColor: COLORS.border, backgroundColor: COLORS.bgCard },
  filterRow: { flexDirection: 'row', marginTop: SPACING.md, gap: SPACING.sm },
  filterBtn: {
    flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.pill,
    alignItems: 'center', borderWidth: 2, borderColor: COLORS.border, backgroundColor: COLORS.bg,
  },
  filterBtnActive: { backgroundColor: COLORS.emerald, borderColor: COLORS.emerald },
  filterText: { color: COLORS.textMuted, fontSize: FONT_SIZE.xs, fontWeight: '700' },
  filterTextActive: { color: '#fff' },

  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bgCard,
    padding: SPACING.md, borderRadius: RADIUS.md, marginBottom: SPACING.sm,
    borderWidth: 2, borderColor: COLORS.border,
  },
  rowLearned: { backgroundColor: COLORS.successBg, borderColor: COLORS.success },

  idBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.bgElevated, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.sm },
  idBadgeLearned: { backgroundColor: COLORS.emerald },
  rowId: { color: COLORS.textMuted, fontSize: FONT_SIZE.xs, fontWeight: '800' },

  rowMain: { flex: 1 },
  rowArabic: { color: COLORS.text, fontSize: FONT_SIZE.xl, writingDirection: 'rtl', fontWeight: '700' },
  rowMeta: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 },
  rowLatin: { color: COLORS.emerald, fontSize: FONT_SIZE.sm, fontWeight: '700' },
  rowMeaning: { color: COLORS.textMuted, fontSize: FONT_SIZE.sm },

  checkbox: {
    width: 30, height: 30, borderRadius: 15, borderWidth: 3,
    borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  checkmark: { color: '#fff', fontWeight: '900', fontSize: 16 },
});
