import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZE, SHADOW } from '../theme/theme';
import { PrimaryButton } from '../components/UI';
import { getLearnedIds, getSettings, updateMemoryScore } from '../storage/storage';
import { getActivePool, buildMemoryPairs } from '../utils/gameLogic';

const PAIR_COUNT = 6;

export default function MemoryScreen({ navigation }) {
  const [cards, setCards] = useState([]);
  const [pairColorMap, setPairColorMap] = useState({});
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState(false);

  const init = useCallback(async () => {
    const [ids, settings] = await Promise.all([getLearnedIds(), getSettings()]);
    const pool = getActivePool(ids, settings.includeLearned);
    const built = buildMemoryPairs(pool, PAIR_COUNT);
    // Her pairId için bir renk ata
    const uniquePairs = [...new Set(built.map((c) => c.pairId))];
    const colorMap = {};
    uniquePairs.forEach((pid, i) => { colorMap[pid] = i % COLORS.pair.length; });
    setPairColorMap(colorMap);
    setCards(built);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setDone(false);
    setLoading(false);
  }, []);

  useEffect(() => { init(); }, [init]);

  const handleTap = (card) => {
    if (flipped.length === 2) return;
    if (flipped.find((c) => c.key === card.key)) return;
    if (matched.includes(card.pairId)) return;

    const newFlipped = [...flipped, card];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = newFlipped;
      if (a.pairId === b.pairId) {
        setTimeout(() => {
          setMatched((prev) => {
            const next = [...prev, a.pairId];
            if (next.length === PAIR_COUNT) {
              setDone(true);
              updateMemoryScore({ moves: moves + 1 });
            }
            return next;
          });
          setFlipped([]);
        }, 600);
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  if (loading) return <View style={styles.container} />;

  if (cards.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.emptyEmoji}>😕</Text>
        <Text style={styles.emptyTitle}>Yeterli isim yok</Text>
        <PrimaryButton title="Ana Menü" onPress={() => navigation.goBack()} style={{ marginTop: SPACING.lg }} />
      </View>
    );
  }

  if (done) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={{ fontSize: 80 }}>🎉</Text>
        <Text style={styles.winTitle}>Tamamlandı!</Text>
        <Text style={styles.winMoves}>{moves} hamlede bitirdin 🏆</Text>
        <View style={{ height: SPACING.xl }} />
        <PrimaryButton title="Yeni Oyun" onPress={init} />
        <View style={{ height: SPACING.md }} />
        <PrimaryButton title="Ana Menü" onPress={() => navigation.goBack()} variant="ghost" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.topBar}>
        <View style={styles.statBadge}>
          <Text style={styles.statText}>🎯 {moves} hamle</Text>
        </View>
        <View style={styles.statBadge}>
          <Text style={styles.statText}>✅ {matched.length}/{PAIR_COUNT}</Text>
        </View>
      </View>

      <View style={styles.grid}>
        {cards.map((card) => {
          const isFlipped = !!flipped.find((c) => c.key === card.key);
          const isMatched = matched.includes(card.pairId);
          const show = isFlipped || isMatched;
          const isArabic = card.face === 'arabic';
          const colorIdx = pairColorMap[card.pairId] ?? 0;
          const pairColor = COLORS.pair[colorIdx];
          const pairBg = COLORS.pairBg[colorIdx];

          return (
            <TouchableOpacity
              key={card.key}
              activeOpacity={0.8}
              onPress={() => handleTap(card)}
              style={[
                styles.card,
                show && { backgroundColor: pairBg, borderColor: pairColor },
                isMatched && styles.cardMatched,
                !show && styles.cardHidden,
              ]}
            >
              {show ? (
                isArabic ? (
                  <View style={{ alignItems: 'center' }}>
                    <Text style={[styles.cardArabic, { color: pairColor }]}>{card.content}</Text>
                    <Text style={[styles.cardLatin, { color: pairColor }]}>{card.latin}</Text>
                  </View>
                ) : (
                  <Text style={[styles.cardMeaning, { color: pairColor }]}>{card.content}</Text>
                )
              ) : (
                <Text style={styles.cardBack}>✦</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity onPress={init} style={styles.restartBtn}>
        <Text style={styles.restartText}>↻  Yeniden başlat</Text>
      </TouchableOpacity>
      <View style={{ height: SPACING.xxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.lg },
  content: { padding: SPACING.md },

  emptyEmoji: { fontSize: 64, marginBottom: SPACING.md },
  emptyTitle: { color: COLORS.text, fontSize: FONT_SIZE.xl, fontWeight: '800' },

  topBar: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: SPACING.md },
  statBadge: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.pill, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, borderWidth: 2, borderColor: COLORS.border },
  statText: { color: COLORS.text, fontSize: FONT_SIZE.md, fontWeight: '700' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: {
    width: '31%', aspectRatio: 0.75, marginBottom: SPACING.sm,
    borderRadius: RADIUS.md, borderWidth: 3,
    alignItems: 'center', justifyContent: 'center', padding: SPACING.xs,
    ...SHADOW.soft,
  },
  cardHidden: { backgroundColor: COLORS.bgElevated, borderColor: COLORS.border },
  cardMatched: { opacity: 0.6 },
  cardArabic: { fontSize: 22, writingDirection: 'rtl', fontWeight: '700', textAlign: 'center' },
  cardLatin: { fontSize: 9, fontWeight: '700', marginTop: 2, textAlign: 'center' },
  cardMeaning: { fontSize: 11, fontWeight: '700', lineHeight: 16, textAlign: 'center' },
  cardBack: { color: COLORS.gold, fontSize: 32 },

  restartBtn: { alignItems: 'center', padding: SPACING.md, marginTop: SPACING.md },
  restartText: { color: COLORS.emerald, fontSize: FONT_SIZE.md, fontWeight: '700' },

  winTitle: { color: COLORS.emerald, fontSize: FONT_SIZE.xxl, fontWeight: '900', marginTop: SPACING.sm },
  winMoves: { color: COLORS.textMuted, fontSize: FONT_SIZE.lg, marginTop: SPACING.sm, fontWeight: '600' },
});
