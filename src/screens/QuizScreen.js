import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import * as Speech from 'expo-speech';
import { ESMAUL_HUSNA } from '../data/esmaulHusna';
import { COLORS, SPACING, RADIUS, FONT_SIZE, SHADOW } from '../theme/theme';
import { PrimaryButton, ProgressBar } from '../components/UI';
import { getLearnedIds, getSettings, updateQuizScore, toggleLearned, getNewMilestoneIndex, markMilestoneCelebrated } from '../storage/storage';
import { SIYER_MILESTONES } from '../data/siyerData';
import MilestoneCelebration from '../components/MilestoneCelebration';
import { getActivePool, buildQuizQuestion } from '../utils/gameLogic';

const QUESTIONS_PER_ROUND = 10;
const OPTION_COLORS = [
  { border: '#2563EB', bg: '#EFF6FF', text: '#1E40AF' },
  { border: '#DC2626', bg: '#FEF2F2', text: '#991B1B' },
  { border: '#16A34A', bg: '#F0FDF4', text: '#14532D' },
  { border: '#7C3AED', bg: '#F5F3FF', text: '#5B21B6' },
];

export default function QuizScreen({ navigation, route }) {
  const filterIds = route.params?.nameIds ?? null;
  const [pool, setPool] = useState([]);
  const [question, setQuestion] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [celebrationMilestone, setCelebrationMilestone] = useState(null);

  const init = useCallback(async () => {
    const [ids, settings] = await Promise.all([getLearnedIds(), getSettings()]);
    const activePool = filterIds
      ? ESMAUL_HUSNA.filter((n) => filterIds.includes(n.id))
      : getActivePool(ids, settings.includeLearned);
    setPool(activePool);
    setQIndex(0);
    setCorrect(0);
    setSelected(null);
    setFinished(false);
    setQuestion(buildQuizQuestion(activePool, ESMAUL_HUSNA, 'arabicToMeaning'));
    setLoading(false);
  }, []);

  useEffect(() => { init(); }, [init]);

  const speak = async (text) => {
    await Speech.stop();
    setSpeaking(true);
    Speech.speak(text, { language: 'ar-SA', rate: 0.75, onDone: () => setSpeaking(false), onError: () => setSpeaking(false) });
  };

  const handleSelect = (option) => {
    if (selected) return;
    setSelected(option);
    if (option.id === question.correctId) setCorrect((c) => c + 1);
  };

  const handleNext = async () => {
    const nextIdx = qIndex + 1;
    if (nextIdx >= QUESTIONS_PER_ROUND) {
      await updateQuizScore({ correct, totalQuestions: QUESTIONS_PER_ROUND });
      setFinished(true);
      return;
    }
    setQIndex(nextIdx);
    setSelected(null);
    setQuestion(buildQuizQuestion(pool, ESMAUL_HUSNA, 'arabicToMeaning'));
  };

  const handleMarkLearned = async () => {
    if (!question) return;
    const next = await toggleLearned(question.correctId);
    const idx = await getNewMilestoneIndex(next.length);
    if (idx >= 0) setCelebrationMilestone(SIYER_MILESTONES[idx]);
  };

  const handleCelebrationDismiss = async () => {
    if (celebrationMilestone) await markMilestoneCelebrated(celebrationMilestone.id);
    setCelebrationMilestone(null);
  };

  if (loading) return <View style={styles.container} />;

  if (pool.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.emptyEmoji}>😕</Text>
        <Text style={styles.emptyTitle}>Çalışılacak isim yok</Text>
        <PrimaryButton title="Ana Menü" onPress={() => navigation.goBack()} style={{ marginTop: SPACING.lg }} />
      </View>
    );
  }

  if (finished) {
    const pct = Math.round((correct / QUESTIONS_PER_ROUND) * 100);
    const { emoji, verdict } =
      pct >= 90 ? { emoji: '🌟', verdict: 'Olağanüstü!' } :
      pct >= 70 ? { emoji: '🎉', verdict: 'Çok iyi!' } :
      pct >= 50 ? { emoji: '💪', verdict: 'Fena değil, devam!' } :
      { emoji: '🤔', verdict: 'Tekrar dene!' };
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={{ fontSize: 80 }}>{emoji}</Text>
        <Text style={styles.resultPct}>%{pct}</Text>
        <Text style={styles.resultLabel}>{correct} / {QUESTIONS_PER_ROUND} doğru</Text>
        <Text style={styles.resultVerdict}>{verdict}</Text>
        <View style={{ height: SPACING.xl }} />
        <PrimaryButton title="Tekrar Oyna" onPress={init} />
        <View style={{ height: SPACING.md }} />
        <PrimaryButton title="Ana Menü" onPress={() => navigation.goBack()} variant="ghost" />
      </View>
    );
  }

  return (
    <>
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.topBar}>
        <View style={styles.counterBadge}>
          <Text style={styles.counter}>Soru {qIndex + 1}/{QUESTIONS_PER_ROUND}</Text>
        </View>
        <View style={styles.scoreBadge}>
          <Text style={styles.scoreText}>⭐ {correct} doğru</Text>
        </View>
      </View>
      <ProgressBar value={qIndex + (selected ? 1 : 0)} max={QUESTIONS_PER_ROUND} />

      {/* Soru kartı — her zaman Arapça + Latince */}
      <View style={styles.promptCard}>
        <Text style={styles.promptLabel}>❓ Bu ismin anlamı nedir?</Text>
        <Text style={styles.promptArabic}>{question.correct.arabic}</Text>
        <Text style={styles.promptLatin}>{question.correct.latin}</Text>
        <TouchableOpacity
          onPress={() => speak(question.correct.arabic)}
          style={[styles.speakBtn, speaking && styles.speakBtnActive]}
        >
          <Text style={styles.speakBtnText}>{speaking ? '🔊' : '🔈'} Sesli oku</Text>
        </TouchableOpacity>
      </View>

      {/* Seçenekler — her zaman Türkçe anlam */}
      <View style={styles.options}>
        {question.options.map((opt, i) => {
          const isCorrect = opt.id === question.correctId;
          const isSelected = selected && selected.id === opt.id;
          const baseColor = OPTION_COLORS[i % OPTION_COLORS.length];
          let bg = baseColor.bg;
          let borderColor = baseColor.border;
          let textColor = baseColor.text;

          if (selected) {
            if (isCorrect) { bg = COLORS.successBg; borderColor = COLORS.success; textColor = COLORS.emerald; }
            else if (isSelected) { bg = COLORS.errorBg; borderColor = COLORS.error; textColor = COLORS.error; }
            else { bg = COLORS.bgElevated; borderColor = COLORS.border; textColor = COLORS.textMuted; }
          }

          return (
            <TouchableOpacity
              key={opt.id}
              activeOpacity={0.8}
              onPress={() => handleSelect(opt)}
              disabled={!!selected}
              style={[styles.optionBtn, { backgroundColor: bg, borderColor }]}
            >
              <Text style={styles.optionIndex}>{['A', 'B', 'C', 'D'][i]}</Text>
              <Text style={[styles.optionText, { color: textColor }]}>{opt.meaning}</Text>
              {selected && isCorrect && <Text style={styles.optionCheck}>✓</Text>}
              {selected && isSelected && !isCorrect && <Text style={styles.optionX}>✗</Text>}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Geri bildirim */}
      {selected && (
        <View style={[styles.feedback, selected.id === question.correctId ? styles.feedbackCorrect : styles.feedbackWrong]}>
          <Text style={styles.feedbackTitle}>
            {selected.id === question.correctId ? '🎉 Doğru!' : '😅 Doğru cevap:'}
          </Text>
          <Text style={styles.feedbackArabic}>{question.correct.arabic}</Text>
          <Text style={styles.feedbackLatin}>{question.correct.latin}</Text>
          <Text style={styles.feedbackMeaning}>{question.correct.meaning}</Text>
          <Text style={styles.feedbackDesc}>{question.correct.description}</Text>
          <TouchableOpacity onPress={handleMarkLearned} style={styles.markBtn}>
            <Text style={styles.markBtnText}>📌 "Öğrendim" olarak işaretle/kaldır</Text>
          </TouchableOpacity>
          <PrimaryButton
            title={qIndex + 1 >= QUESTIONS_PER_ROUND ? 'Sonucu Gör 🏆' : 'Sonraki Soru →'}
            onPress={handleNext}
            style={{ marginTop: SPACING.md }}
          />
        </View>
      )}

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
  emptyTitle: { color: COLORS.text, fontSize: FONT_SIZE.xl, fontWeight: '800' },

  topBar: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm },
  counterBadge: { backgroundColor: COLORS.flashcardBg, borderRadius: RADIUS.pill, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderWidth: 2, borderColor: COLORS.flashcard },
  counter: { color: COLORS.flashcard, fontSize: FONT_SIZE.sm, fontWeight: '700' },
  scoreBadge: { backgroundColor: COLORS.bgElevated, borderRadius: RADIUS.pill, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderWidth: 2, borderColor: COLORS.border },
  scoreText: { color: COLORS.text, fontSize: FONT_SIZE.sm, fontWeight: '700' },

  promptCard: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.xl, padding: SPACING.xl,
    marginTop: SPACING.lg, marginBottom: SPACING.lg, borderWidth: 3, borderColor: COLORS.border,
    alignItems: 'center', ...SHADOW.card,
  },
  promptLabel: { color: COLORS.gold, fontSize: FONT_SIZE.sm, fontWeight: '700', marginBottom: SPACING.md },
  promptArabic: { color: COLORS.text, fontSize: FONT_SIZE.arabic, lineHeight: 68, writingDirection: 'rtl', fontWeight: '700', textAlign: 'center' },
  promptLatin: { color: COLORS.emerald, fontSize: FONT_SIZE.lg, marginTop: SPACING.sm, fontWeight: '700' },
  speakBtn: {
    marginTop: SPACING.md, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill, borderWidth: 2, borderColor: COLORS.border, backgroundColor: COLORS.bgElevated,
  },
  speakBtnActive: { backgroundColor: COLORS.emeraldLight, borderColor: COLORS.emerald },
  speakBtnText: { color: COLORS.textMuted, fontSize: FONT_SIZE.sm, fontWeight: '600' },

  options: { gap: SPACING.sm },
  optionBtn: {
    flexDirection: 'row', alignItems: 'center', padding: SPACING.md,
    borderRadius: RADIUS.md, borderWidth: 2, marginBottom: SPACING.xs,
  },
  optionIndex: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.08)',
    textAlign: 'center', lineHeight: 28, fontWeight: '800', fontSize: FONT_SIZE.sm,
    marginRight: SPACING.sm, color: COLORS.text,
  },
  optionText: { flex: 1, fontSize: FONT_SIZE.md, fontWeight: '600', lineHeight: 22 },
  optionCheck: { fontSize: 20, marginLeft: SPACING.sm },
  optionX: { fontSize: 20, marginLeft: SPACING.sm },

  feedback: {
    marginTop: SPACING.lg, padding: SPACING.lg, borderRadius: RADIUS.xl,
    borderWidth: 3, alignItems: 'center',
  },
  feedbackCorrect: { backgroundColor: COLORS.successBg, borderColor: COLORS.success },
  feedbackWrong: { backgroundColor: COLORS.errorBg, borderColor: COLORS.error },
  feedbackTitle: { color: COLORS.text, fontSize: FONT_SIZE.lg, fontWeight: '800', marginBottom: SPACING.sm },
  feedbackArabic: { color: COLORS.text, fontSize: FONT_SIZE.arabic, marginTop: SPACING.sm, writingDirection: 'rtl' },
  feedbackLatin: { color: COLORS.emerald, fontSize: FONT_SIZE.lg, marginTop: SPACING.xs, fontWeight: '700' },
  feedbackMeaning: { color: COLORS.text, fontSize: FONT_SIZE.md, marginTop: SPACING.sm, textAlign: 'center', fontWeight: '600' },
  feedbackDesc: { color: COLORS.textMuted, fontSize: FONT_SIZE.sm, marginTop: SPACING.xs, textAlign: 'center', lineHeight: 20 },
  markBtn: { marginTop: SPACING.md, padding: SPACING.sm },
  markBtnText: { color: COLORS.gold, fontSize: FONT_SIZE.sm, fontWeight: '700' },

  resultPct: { color: COLORS.emerald, fontSize: 80, fontWeight: '900', marginTop: SPACING.sm },
  resultLabel: { color: COLORS.text, fontSize: FONT_SIZE.xl, marginTop: SPACING.sm, fontWeight: '700' },
  resultVerdict: { color: COLORS.textMuted, fontSize: FONT_SIZE.lg, marginTop: SPACING.sm, fontWeight: '600' },
});
