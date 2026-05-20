import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, PanResponder, Animated } from 'react-native';
import * as Speech from 'expo-speech';
import { COLORS, SPACING, RADIUS, FONT_SIZE, SHADOW } from '../theme/theme';
import { PrimaryButton } from '../components/UI';
import { getLearnedIds, getSettings, toggleLearned, incrementFlashcardViewed, getNewMilestoneIndex, markMilestoneCelebrated } from '../storage/storage';
import { ESMAUL_HUSNA } from '../data/esmaulHusna';
import { SIYER_MILESTONES } from '../data/siyerData';
import { getActivePool, shuffle } from '../utils/gameLogic';
import MilestoneCelebration from '../components/MilestoneCelebration';

export default function FlashcardScreen({ navigation, route }) {
  const filterIds = route.params?.nameIds ?? null;
  const [pool, setPool] = useState([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [learnedIds, setLearnedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [celebrationMilestone, setCelebrationMilestone] = useState(null);

  // 3D flip animation
  const flipAnim = useRef(new Animated.Value(0)).current;
  const isFlippedRef = useRef(false);

  // swipe animation
  const translateX = useRef(new Animated.Value(0)).current;
  const indexRef = useRef(0);
  const poolRef = useRef([]);
  const initRef = useRef(null);

  const frontRotate = flipAnim.interpolate({ inputRange: [0, 180], outputRange: ['0deg', '180deg'] });
  const backRotate = flipAnim.interpolate({ inputRange: [0, 180], outputRange: ['180deg', '360deg'] });

  const flipCard = () => {
    const toValue = isFlippedRef.current ? 0 : 180;
    isFlippedRef.current = !isFlippedRef.current;
    setFlipped(isFlippedRef.current);
    Animated.spring(flipAnim, { toValue, friction: 8, tension: 40, useNativeDriver: true }).start();
  };

  const resetFlip = () => {
    isFlippedRef.current = false;
    setFlipped(false);
    flipAnim.setValue(0);
  };

  const speak = useCallback(async (item) => {
    if (!item) return;
    await Speech.stop();
    setSpeaking(true);
    Speech.speak(item.arabic, {
      language: 'ar-SA',
      rate: 0.75,
      onDone: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  }, []);

  const setIndexSynced = (val) => {
    indexRef.current = val;
    setIndex(val);
  };

  const init = useCallback(async () => {
    const [ids, settings] = await Promise.all([getLearnedIds(), getSettings()]);
    setLearnedIds(ids);
    const activePool = filterIds
      ? ESMAUL_HUSNA.filter((n) => filterIds.includes(n.id)).sort((a, b) => a.id - b.id)
      : getActivePool(ids, settings.includeLearned).sort((a, b) => a.id - b.id);
    poolRef.current = activePool;
    setPool(activePool);
    setIndexSynced(0);
    resetFlip();
    setLoading(false);
  }, []);

  initRef.current = init;
  useEffect(() => { init(); }, [init]);

  const animateSwipe = useCallback((direction, onDone) => {
    Animated.sequence([
      Animated.timing(translateX, { toValue: direction * 400, duration: 180, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: -direction * 400, duration: 0, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start(onDone);
  }, [translateX]);

  const panResponder = useRef(PanResponder.create({
    // Tüm dokunuşları yakala — içindeki butonlarla çakışmayı önler
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => false,
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 || Math.abs(g.dy) > 8,
    onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderMove: (_, g) => {
      if (Math.abs(g.dx) > Math.abs(g.dy)) translateX.setValue(g.dx);
    },
    onPanResponderRelease: (_, g) => {
      const cur = indexRef.current;
      const p = poolRef.current;
      const totalMove = Math.sqrt(g.dx * g.dx + g.dy * g.dy);

      if (totalMove < 8) {
        // Tap — kartı çevir
        flipCard();
        return;
      }

      if (g.dx < -80) {
        if (cur + 1 >= p.length) {
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
          Alert.alert('Tebrikler! 🎉', 'Bu sette tüm kartları gördün.', [
            { text: 'Yeniden karıştır', onPress: () => initRef.current?.() },
            { text: 'Ana menü', onPress: () => navigation.goBack() },
          ]);
        } else {
          animateSwipe(-1, () => { resetFlip(); incrementFlashcardViewed(); setIndexSynced(cur + 1); });
        }
      } else if (g.dx > 80 && cur > 0) {
        animateSwipe(1, () => { resetFlip(); setIndexSynced(cur - 1); });
      } else {
        Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
      }
    },
    onPanResponderTerminate: () => {
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
    },
  })).current;

  if (loading) return <View style={styles.container} />;

  if (pool.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.emptyEmoji}>🤔</Text>
        <Text style={styles.emptyTitle}>İsim kalmadı</Text>
        <Text style={styles.emptyText}>Hepsini öğrendin! Ayarlardan "Öğrenilenleri dahil et" seçeneğini aç.</Text>
        <PrimaryButton title="Ana Menü" onPress={() => navigation.goBack()} style={{ marginTop: SPACING.lg }} />
      </View>
    );
  }

  const current = pool[index];
  const isLearned = learnedIds.includes(current.id);

  const handleNext = async () => {
    await incrementFlashcardViewed();
    if (index + 1 >= pool.length) {
      Alert.alert('Tebrikler! 🎉', 'Bu sette tüm kartları gördün.', [
        { text: 'Yeniden karıştır', onPress: init },
        { text: 'Ana menü', onPress: () => navigation.goBack() },
      ]);
    } else {
      resetFlip();
      setIndexSynced(index + 1);
    }
  };

  const handlePrev = () => {
    resetFlip();
    setIndexSynced(Math.max(0, index - 1));
  };

  const handleToggleLearned = async () => {
    const next = await toggleLearned(current.id);
    setLearnedIds(next);
    const idx = await getNewMilestoneIndex(next.length);
    if (idx >= 0) setCelebrationMilestone(SIYER_MILESTONES[idx]);
  };

  const handleCelebrationDismiss = async () => {
    if (celebrationMilestone) await markMilestoneCelebrated(celebrationMilestone.id);
    setCelebrationMilestone(null);
  };

  return (
    <>
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Üst bar */}
      <View style={styles.topBar}>
        <View style={styles.counterBadge}>
          <Text style={styles.counter}>{index + 1} / {pool.length}</Text>
        </View>
        <TouchableOpacity onPress={() => speak(current)} style={[styles.speakBtn, speaking && styles.speakBtnActive]}>
          <Text style={styles.speakBtnText}>{speaking ? '🔊' : '🔈'}</Text>
        </TouchableOpacity>
      </View>

      {/* Kart */}
      <Animated.View style={{ transform: [{ translateX }] }} {...panResponder.panHandlers}>
        <View style={styles.cardContainer}>
          {/* Ön yüz */}
          <Animated.View style={[styles.card, styles.cardFront, { transform: [{ perspective: 1200 }, { rotateY: frontRotate }] }]}>
            <Text style={styles.hintTop}>✨ İSİM ✨</Text>
            <Text style={styles.arabicText}>{current.arabic}</Text>
            <Text style={styles.latinText}>{current.latin}</Text>
            <Text style={styles.idBadge}>#{current.id}</Text>
            <Text style={styles.hintBottom}>👆 Dokun → Anlamı gör</Text>
            <Text style={styles.swipeHint}>← Sonraki  ·  Önceki →</Text>
          </Animated.View>

          {/* Arka yüz */}
          <Animated.View style={[styles.card, styles.cardBack, { transform: [{ perspective: 1200 }, { rotateY: backRotate }] }]}>
            <Text style={styles.hintTop}>💡 ANLAMI</Text>
            <Text style={styles.meaningText}>{current.meaning}</Text>
            <Text style={styles.descText}>{current.description}</Text>
            <Text style={styles.hintBottom}>👆 Dokun → İsme dön</Text>
            <Text style={styles.swipeHint}>← Sonraki  ·  Önceki →</Text>
          </Animated.View>
        </View>
      </Animated.View>

      {/* Öğrendim butonu */}
      <TouchableOpacity
        onPress={handleToggleLearned}
        style={[styles.learnBtn, isLearned && styles.learnBtnActive]}
        activeOpacity={0.75}
      >
        <Text style={[styles.learnBtnText, isLearned && styles.learnBtnTextActive]}>
          {isLearned ? '✅  Öğrenildi!' : '○  Öğrendim olarak işaretle'}
        </Text>
      </TouchableOpacity>

      {/* Navigasyon */}
      <View style={styles.navRow}>
        <TouchableOpacity onPress={handlePrev} disabled={index === 0}
          style={[styles.navBtn, index === 0 && styles.navBtnDisabled]}>
          <Text style={styles.navBtnText}>‹  Önceki</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleNext} style={[styles.navBtn, styles.navBtnPrimary]}>
          <Text style={[styles.navBtnText, { color: '#fff' }]}>Sonraki  ›</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: SPACING.xxl }} />
    </ScrollView>
    <MilestoneCelebration
      visible={!!celebrationMilestone}
      milestone={celebrationMilestone}
      onDismiss={handleCelebrationDismiss}
    />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.lg },
  content: { padding: SPACING.lg },

  emptyEmoji: { fontSize: 64, marginBottom: SPACING.md },
  emptyTitle: { color: COLORS.text, fontSize: FONT_SIZE.xl, fontWeight: '800', marginBottom: SPACING.sm },
  emptyText: { color: COLORS.textMuted, fontSize: FONT_SIZE.md, textAlign: 'center', lineHeight: 24 },

  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  counterBadge: {
    backgroundColor: COLORS.emeraldLight, borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
  },
  counter: { color: COLORS.emerald, fontSize: FONT_SIZE.sm, fontWeight: '700' },
  speakBtn: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.bgElevated,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.border,
  },
  speakBtnActive: { backgroundColor: COLORS.emeraldLight, borderColor: COLORS.emerald },
  speakBtnText: { fontSize: 22 },

  cardContainer: { width: '100%', height: 420 },
  card: {
    position: 'absolute', width: '100%', height: '100%',
    borderRadius: RADIUS.xl, padding: SPACING.xl,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: COLORS.border,
    backfaceVisibility: 'hidden',
    ...SHADOW.card,
  },
  cardFront: { backgroundColor: COLORS.bgCard },
  cardBack: { backgroundColor: COLORS.emeraldLight, borderColor: COLORS.emerald },

  hintTop: { color: COLORS.gold, fontSize: FONT_SIZE.xs, fontWeight: '700', letterSpacing: 2, marginBottom: SPACING.lg },
  arabicText: { color: COLORS.text, fontSize: FONT_SIZE.arabicLg, textAlign: 'center', writingDirection: 'rtl', lineHeight: 84 },
  latinText: { color: COLORS.emerald, fontSize: FONT_SIZE.lg, marginTop: SPACING.sm, fontWeight: '700' },
  idBadge: { color: COLORS.gold, fontSize: FONT_SIZE.xs, fontWeight: '700', marginTop: SPACING.md },
  meaningText: { color: COLORS.emerald, fontSize: FONT_SIZE.xl, fontWeight: '800', textAlign: 'center', lineHeight: 34 },
  descText: { color: COLORS.textMuted, fontSize: FONT_SIZE.md, textAlign: 'center', marginTop: SPACING.md, lineHeight: 24 },
  hintBottom: { color: COLORS.textDim, fontSize: FONT_SIZE.xs, marginTop: SPACING.lg },
  swipeHint: { color: COLORS.textDim, fontSize: 11, marginTop: 4 },

  learnBtn: {
    marginTop: SPACING.lg, padding: SPACING.md, borderRadius: RADIUS.pill,
    borderWidth: 2, borderColor: COLORS.border, alignItems: 'center',
    backgroundColor: COLORS.bgCard,
  },
  learnBtnActive: { backgroundColor: COLORS.successBg, borderColor: COLORS.success },
  learnBtnText: { color: COLORS.textMuted, fontSize: FONT_SIZE.md, fontWeight: '600' },
  learnBtnTextActive: { color: COLORS.success, fontWeight: '800' },

  navRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.md, gap: SPACING.md },
  navBtn: { flex: 1, padding: SPACING.md, borderRadius: RADIUS.pill, alignItems: 'center', borderWidth: 2, borderColor: COLORS.border, backgroundColor: COLORS.bgCard },
  navBtnPrimary: { backgroundColor: COLORS.emerald, borderColor: COLORS.emerald },
  navBtnDisabled: { opacity: 0.35 },
  navBtnText: { color: COLORS.text, fontSize: FONT_SIZE.md, fontWeight: '700' },
});
