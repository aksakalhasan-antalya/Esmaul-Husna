// Hafıza eşleştirme: 6 çift (12 kart). İsim ↔ anlam.

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
} from 'react-native';
import { colors, spacing, radius, shadow } from '../theme';
import { Button, ProgressBar } from '../components/UI';
import {
  getLearned,
  getSettings,
  recordMatchGame,
} from '../storage/progress';
import { buildDeck, buildMatchCards, formatTime } from '../utils/deck';

const PAIRS = 6;
const { width } = Dimensions.get('window');
const COLS = 3;
const CARD_GAP = spacing.sm;
const CARD_SIZE =
  (width - spacing.lg * 2 - CARD_GAP * (COLS - 1)) / COLS;

export default function MatchScreen({ navigation }) {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]); // şu an açık olan indexler
  const [matched, setMatched] = useState(new Set()); // pairId set
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);
  const [busy, setBusy] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    setup();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const setup = async () => {
    const learned = await getLearned();
    const sett = await getSettings();
    const deck = buildDeck(learned, sett.excludeLearned);
    const c = buildMatchCards(deck, PAIRS);
    setCards(c);
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
    setSeconds(0);
    setWon(false);
    setBusy(false);

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  };

  const onTapCard = (i) => {
    if (busy) return;
    if (flipped.includes(i)) return;
    if (matched.has(cards[i].pairId)) return;
    if (flipped.length === 2) return;

    const next = [...flipped, i];
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next;
      if (cards[a].pairId === cards[b].pairId) {
        // eşleşme
        setTimeout(() => {
          setMatched((s) => {
            const n = new Set(s);
            n.add(cards[a].pairId);
            return n;
          });
          setFlipped([]);
        }, 600);
      } else {
        // eşleşmedi
        setBusy(true);
        setTimeout(() => {
          setFlipped([]);
          setBusy(false);
        }, 900);
      }
    }
  };

  useEffect(() => {
    if (matched.size === PAIRS && cards.length > 0 && !won) {
      setWon(true);
      if (timerRef.current) clearInterval(timerRef.current);
      recordMatchGame(seconds);
    }
  }, [matched, cards.length]);

  // ---------- Kazandı ekranı ----------
  if (won) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.winLabel}>TEBRİKLER</Text>
        <View style={styles.winStats}>
          <View style={styles.winStat}>
            <Text style={styles.winStatValue}>{formatTime(seconds)}</Text>
            <Text style={styles.winStatLabel}>Süre</Text>
          </View>
          <View style={styles.winDivider} />
          <View style={styles.winStat}>
            <Text style={styles.winStatValue}>{moves}</Text>
            <Text style={styles.winStatLabel}>Hamle</Text>
          </View>
        </View>

        <View style={{ height: spacing.xl }} />

        <Button title="Yeni Oyun" onPress={setup} icon="↻" />
        <View style={{ height: spacing.md }} />
        <Button
          title="Ana Menü"
          variant="ghost"
          onPress={() => navigation.goBack()}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Text style={styles.iconBtnText}>←</Text>
        </Pressable>
        <View style={styles.timerBox}>
          <Text style={styles.timerText}>{formatTime(seconds)}</Text>
        </View>
        <View style={styles.movesBox}>
          <Text style={styles.movesText}>{moves} hamle</Text>
        </View>
      </View>

      <View style={{ marginVertical: spacing.md }}>
        <ProgressBar
          value={matched.size}
          total={PAIRS}
          label="Eşleştirmeler"
        />
      </View>

      <Text style={styles.hint}>
        İsim ve anlamını eşleştir
      </Text>

      <View style={styles.grid}>
        {cards.map((card, i) => {
          const isOpen = flipped.includes(i) || matched.has(card.pairId);
          const isMatched = matched.has(card.pairId);
          return (
            <Pressable
              key={card.key}
              onPress={() => onTapCard(i)}
              style={[
                styles.tile,
                isOpen && styles.tileOpen,
                isMatched && styles.tileMatched,
              ]}
            >
              {isOpen ? (
                card.type === 'name' ? (
                  <View style={styles.tileInner}>
                    <Text style={styles.tileArabic} numberOfLines={1} adjustsFontSizeToFit>
                      {card.arabic}
                    </Text>
                    <Text style={styles.tileLatin} numberOfLines={1} adjustsFontSizeToFit>
                      {card.latin}
                    </Text>
                  </View>
                ) : (
                  <Text
                    style={styles.tileMeaning}
                    numberOfLines={3}
                    adjustsFontSizeToFit
                  >
                    {card.meaning}
                  </Text>
                )
              ) : (
                <Text style={styles.tileBack}>◆</Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.lg,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconBtnText: {
    color: colors.gold,
    fontSize: 20,
  },
  timerBox: {
    flex: 1,
    alignItems: 'center',
  },
  timerText: {
    color: colors.gold,
    fontSize: 28,
    fontWeight: '300',
    letterSpacing: 2,
  },
  movesBox: {
    backgroundColor: colors.bgElevated,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  movesText: {
    color: colors.textMuted,
    fontSize: 12,
    letterSpacing: 0.5,
  },

  hint: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: spacing.md,
    letterSpacing: 0.5,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
    justifyContent: 'center',
  },
  tile: {
    width: CARD_SIZE,
    height: CARD_SIZE * 1.2,
    borderRadius: radius.md,
    backgroundColor: colors.bgElevated,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    ...shadow.card,
  },
  tileOpen: {
    backgroundColor: colors.bgSoft,
    borderColor: colors.borderGold,
  },
  tileMatched: {
    backgroundColor: 'rgba(212, 175, 110, 0.15)',
    borderColor: colors.gold,
  },
  tileInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileArabic: {
    color: colors.gold,
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 4,
  },
  tileLatin: {
    color: colors.text,
    fontSize: 11,
    textAlign: 'center',
    fontWeight: '500',
  },
  tileMeaning: {
    color: colors.text,
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
    paddingHorizontal: 4,
  },
  tileBack: {
    color: colors.goldDeep,
    fontSize: 32,
  },

  // Kazandı
  winLabel: {
    color: colors.gold,
    fontSize: 14,
    letterSpacing: 4,
    marginBottom: spacing.xl,
  },
  winStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
  },
  winStat: {
    alignItems: 'center',
  },
  winStatValue: {
    color: colors.text,
    fontSize: 56,
    fontWeight: '300',
    letterSpacing: 1,
  },
  winStatLabel: {
    color: colors.textMuted,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 4,
  },
  winDivider: {
    width: 1,
    height: 60,
    backgroundColor: colors.border,
  },
});
