import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { TOTAL_NAMES } from '../data/esmaulHusna';
import { SIYER_MILESTONES } from '../data/siyerData';
import { COLORS, SPACING, RADIUS, FONT_SIZE, SHADOW } from '../theme/theme';
import { getLearnedIds, getSettings, setSettings, resetAll, getCelebratedMilestoneIds, markMilestoneCelebrated } from '../storage/storage';
import JourneyMap from '../components/JourneyMap';
import MilestoneCelebration from '../components/MilestoneCelebration';

const MODES = [
  { key: 'Flashcard', emoji: '📚', label: 'Flashcard', color: COLORS.flashcard, bg: COLORS.flashcardBg },
  { key: 'Quiz',      emoji: '🎯', label: 'Quiz',      color: COLORS.quiz,      bg: COLORS.quizBg },
  { key: 'Memory',    emoji: '🧩', label: 'Hafıza',    color: COLORS.memory,    bg: COLORS.memoryBg },
];

export default function HomeScreen({ navigation }) {
  const [learnedIds, setLearnedIds] = useState([]);
  const [settings, setSettingsState] = useState({ includeLearned: false });
  const [celebrationMilestone, setCelebrationMilestone] = useState(null);

  const load = useCallback(async () => {
    const [l, st, celebratedIds] = await Promise.all([
      getLearnedIds(), getSettings(), getCelebratedMilestoneIds(),
    ]);
    setLearnedIds(l);
    setSettingsState(st);

    const completedCount = Math.min(11, Math.floor(l.length / 9));
    if (completedCount > 0 && completedCount > celebratedIds.length) {
      // Yeni açılan milestone'u kutla (henüz kutlanmamış ilk tamamlanan)
      setCelebrationMilestone(SIYER_MILESTONES[celebratedIds.length]);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const toggleIncludeLearned = async (value) => {
    const next = await setSettings({ includeLearned: value });
    setSettingsState(next);
  };

  const handleCelebrationDismiss = async () => {
    if (celebrationMilestone) {
      await markMilestoneCelebrated(celebrationMilestone.id);
    }
    setCelebrationMilestone(null);
  };

  const handleReset = () => {
    Alert.alert('Sıfırlansın mı?', 'Tüm ilerleme ve skorlar silinecek.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sıfırla', style: 'destructive', onPress: async () => { await resetAll(); load(); } },
    ]);
  };

  const learnedCount = learnedIds.length;
  const completedMilestones = Math.min(11, Math.floor(learnedCount / 9));
  const overallPct = Math.round((learnedCount / TOTAL_NAMES) * 100);
  const nextMilestoneAt = (completedMilestones + 1) * 9;
  const toNext = Math.max(0, nextMilestoneAt - learnedCount);

  return (
    <>
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── HERO ── */}
      <LinearGradient
        colors={[COLORS.heroDeep, COLORS.heroMid, COLORS.heroLight]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={styles.hero}
      >
        {/* İslami geometrik desen ipucu */}
        <Text style={styles.heroPattern}>✦ ✦ ✦</Text>

        <Text style={styles.heroArabic}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
        <Text style={styles.heroTitle}>Esmâü'l Hüsnâ</Text>
        <Text style={styles.heroSub}>Allah'ın 99 Güzel İsmi</Text>

        <View style={styles.heroSeparator} />

        <Text style={styles.heroTagline}>
          Peygamber Efendimizin yolculuğunda{'\n'}isimlerin sırrını keşfet ✨
        </Text>

        {/* İlerleme */}
        <View style={styles.heroPillRow}>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillEmoji}>⭐</Text>
            <Text style={styles.heroPillText}>{learnedCount} / {TOTAL_NAMES}</Text>
          </View>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillEmoji}>🗺️</Text>
            <Text style={styles.heroPillText}>{completedMilestones} / 11 kademe</Text>
          </View>
        </View>

        <View style={styles.heroBarWrap}>
          <View style={styles.heroBar}>
            <View style={[styles.heroBarFill, { width: overallPct + '%' }]} />
          </View>
          <Text style={styles.heroBarPct}>{overallPct}%</Text>
        </View>

        {toNext > 0 && completedMilestones < 9 && (
          <Text style={styles.heroHint}>
            Sonraki kademe için {toNext} isim daha öğren
          </Text>
        )}
        {completedMilestones === 11 && (
          <Text style={styles.heroHint}>🎉 Tüm yolculuğu tamamladın!</Text>
        )}
      </LinearGradient>

      {/* ── HIZLI MODLAR ── */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>✦ ÇALIŞMA MODLARI</Text>
        <View style={styles.modesRow}>
          {MODES.map((m) => (
            <TouchableOpacity
              key={m.key}
              style={[styles.modeBtn, { backgroundColor: m.bg }]}
              onPress={() => navigation.navigate(m.key)}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[m.bg, '#fff']}
                style={styles.modeBtnInner}
              >
                <Text style={styles.modeEmoji}>{m.emoji}</Text>
                <Text style={[styles.modeLabel, { color: m.color }]}>{m.label}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ── SİYER HARİTASI ── */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>✦ SİYER YOLCULUĞU HARİTASI</Text>
        <Text style={styles.sectionSub}>
          Her 9 isimde bir kademe açılır · Mekke'den Medine'ye
        </Text>

        <View style={styles.mapWrap}>
          <JourneyMap
            learnedCount={learnedCount}
            onMilestonePress={(milestone) =>
              navigation.navigate('SiyerDetail', { milestone, learnedCount })
            }
          />
        </View>

        <View style={styles.mapLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.success }]} />
            <Text style={styles.legendText}>Tamamlandı</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.goldBright }]} />
            <Text style={styles.legendText}>Aktif</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#5C4A2A' }]} />
            <Text style={styles.legendText}>Kilitli</Text>
          </View>
        </View>
      </View>

      {/* ── ALT BUTONLAR ── */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.listBtn}
          onPress={() => navigation.navigate('Progress')}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[COLORS.emerald, COLORS.emeraldMid]}
            style={styles.listBtnGrad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.listBtnText}>📋  Tüm 99 İsmi Gör</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.settingsCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingTitle}>Öğrenilenleri dahil et</Text>
            <Text style={styles.settingSub}>
              {settings.includeLearned ? 'Tüm 99 isim üzerinden çalış' : 'Sadece öğrenilmeyenler'}
            </Text>
          </View>
          <Switch
            value={settings.includeLearned}
            onValueChange={toggleIncludeLearned}
            trackColor={{ false: COLORS.bgElevated, true: COLORS.emeraldLight }}
            thumbColor={settings.includeLearned ? COLORS.emerald : '#ccc'}
          />
        </View>

        <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
          <Text style={styles.resetText}>İlerlemeyi sıfırla</Text>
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
  content: {},

  // Hero
  hero: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
    alignItems: 'center',
  },
  heroPattern: { color: COLORS.goldBright, fontSize: 18, letterSpacing: 12, marginBottom: SPACING.sm, opacity: 0.7 },
  heroArabic: { color: 'rgba(255,255,255,0.6)', fontSize: FONT_SIZE.xs, letterSpacing: 2, marginBottom: SPACING.sm, fontStyle: 'italic' },
  heroTitle: { color: '#FFFFFF', fontSize: 34, fontWeight: '900', textAlign: 'center', letterSpacing: 0.5 },
  heroSub: { color: COLORS.goldSoft, fontSize: FONT_SIZE.md, marginTop: 4, fontWeight: '600', opacity: 0.9 },
  heroSeparator: { width: 60, height: 2, backgroundColor: COLORS.goldBright, opacity: 0.5, marginVertical: SPACING.md, borderRadius: 1 },
  heroTagline: { color: 'rgba(255,255,255,0.8)', fontSize: FONT_SIZE.sm, textAlign: 'center', lineHeight: 22, fontWeight: '500' },

  heroPillRow: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.lg },
  heroPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill, borderWidth: 1, borderColor: 'rgba(218,165,32,0.4)',
  },
  heroPillEmoji: { fontSize: 14 },
  heroPillText: { color: '#fff', fontSize: FONT_SIZE.sm, fontWeight: '700' },

  heroBarWrap: { flexDirection: 'row', alignItems: 'center', width: '85%', marginTop: SPACING.md, gap: SPACING.sm },
  heroBar: { flex: 1, height: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.pill, overflow: 'hidden' },
  heroBarFill: { height: '100%', backgroundColor: COLORS.goldGlow, borderRadius: RADIUS.pill },
  heroBarPct: { color: COLORS.goldSoft, fontSize: FONT_SIZE.xs, fontWeight: '800', minWidth: 30 },
  heroHint: { color: 'rgba(245,222,179,0.8)', fontSize: FONT_SIZE.xs, marginTop: SPACING.sm, fontStyle: 'italic' },

  // Section
  section: { paddingHorizontal: SPACING.md, paddingTop: SPACING.lg },
  sectionLabel: { color: COLORS.gold, fontSize: 11, fontWeight: '800', letterSpacing: 2.5, marginBottom: SPACING.xs },
  sectionSub: { color: COLORS.textMuted, fontSize: FONT_SIZE.xs, marginBottom: SPACING.md, fontStyle: 'italic' },

  // Modlar
  modesRow: { flexDirection: 'row', gap: SPACING.sm },
  modeBtn: {
    flex: 1, borderRadius: RADIUS.lg, overflow: 'hidden',
    borderWidth: 1.5, borderColor: COLORS.borderLight, ...SHADOW.soft,
  },
  modeBtnInner: { alignItems: 'center', paddingVertical: SPACING.md },
  modeEmoji: { fontSize: 30 },
  modeLabel: { fontSize: FONT_SIZE.xs, fontWeight: '800', marginTop: 6, letterSpacing: 0.5 },

  // Harita
  mapWrap: {
    overflow: 'hidden',
    ...SHADOW.card,
    marginBottom: SPACING.sm,
  },
  mapLegend: { flexDirection: 'row', justifyContent: 'center', gap: SPACING.lg, paddingTop: SPACING.xs },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { color: COLORS.textMuted, fontSize: 11, fontWeight: '600' },

  // Alt butonlar
  listBtn: { borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOW.soft, marginBottom: SPACING.md },
  listBtnGrad: { padding: SPACING.md, alignItems: 'center' },
  listBtnText: { color: '#fff', fontSize: FONT_SIZE.md, fontWeight: '800' },

  settingsCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md,
    padding: SPACING.md, borderWidth: 1.5, borderColor: COLORS.borderLight,
    ...SHADOW.soft,
  },
  settingTitle: { color: COLORS.text, fontSize: FONT_SIZE.md, fontWeight: '700' },
  settingSub: { color: COLORS.textMuted, fontSize: FONT_SIZE.xs, marginTop: 2 },

  resetBtn: { alignItems: 'center', padding: SPACING.md, marginTop: SPACING.xs },
  resetText: { color: COLORS.textDim, fontSize: FONT_SIZE.xs, textDecorationLine: 'underline', fontStyle: 'italic' },
});
