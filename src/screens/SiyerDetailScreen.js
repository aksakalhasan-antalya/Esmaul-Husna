import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZE, SHADOW } from '../theme/theme';
import { SIYER_MILESTONES } from '../data/siyerData';
import { getLearnedIds } from '../storage/storage';

export default function SiyerDetailScreen({ route, navigation }) {
  const { milestone, learnedCount = 0 } = route.params;
  const milestoneIdx = SIYER_MILESTONES.findIndex((m) => m.id === milestone.id);
  const completedMilestones = Math.min(11, Math.floor(learnedCount / 9));

  const [learnedIds, setLearnedIds] = useState([]);
  useEffect(() => { getLearnedIds().then(setLearnedIds); }, []);

  // Bu milestone için öğrenilen isimler: tüm learned id'leri sırala, ilgili 9'luk dilimi al
  const sortedLearned = [...learnedIds].sort((a, b) => a - b);
  const milestoneNameIds = sortedLearned.slice(milestoneIdx * 9, (milestoneIdx + 1) * 9);

  const isCompleted = milestoneIdx < completedMilestones;
  const isActive = milestoneIdx === completedMilestones;

  // Bu kademe için gereken ve öğrenilen isim sayısı
  const requiredTotal = (milestoneIdx + 1) * 9;
  const prevRequired = milestoneIdx * 9;
  const learnedInStage = Math.min(9, Math.max(0, learnedCount - prevRequired));

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ── HEADER ── */}
      <LinearGradient
        colors={[milestone.color, milestone.color + 'CC', milestone.colorBg]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerEmoji}>{milestone.emoji}</Text>
        <Text style={styles.headerTitle}>{milestone.title}</Text>
        <Text style={styles.headerSubtitle}>{milestone.subtitle}</Text>

        <View style={styles.dateBadge}>
          <Text style={styles.dateBadgeText}>🗓️  {milestone.date}</Text>
        </View>

        {/* Durum rozeti */}
        <View style={[
          styles.statusBadge,
          isCompleted && styles.statusDone,
          isActive && styles.statusActive,
        ]}>
          <Text style={styles.statusText}>
            {isCompleted ? '✅ Tamamlandı!' : isActive ? '⭐ Şu an bu kademede' : '🔒 Henüz açılmadı'}
          </Text>
        </View>

        {/* İlerleme */}
        <View style={styles.progressRow}>
          <Text style={styles.progressText}>{learnedInStage} / 9 isim</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.round((learnedInStage / 9) * 100)}%` }]} />
        </View>
      </LinearGradient>

      {/* ── HİKAYE ── */}
      <View style={styles.storyCard}>
        <View style={styles.storyLabelRow}>
          <Text style={styles.storyLabelIcon}>📜</Text>
          <Text style={styles.storyLabel}>Bu dönemde neler yaşandı?</Text>
        </View>
        <Text style={styles.storyText}>{milestone.story}</Text>
      </View>

      {/* ── ÇALIŞMA BUTONLARI ── */}
      <View style={styles.actionSection}>
        <Text style={styles.actionTitle}>Bu dönemde çalış</Text>
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Flashcard', { nameIds: milestoneNameIds })}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[COLORS.flashcard, COLORS.flashcard + 'BB']}
              style={styles.actionGrad}
            >
              <Text style={styles.actionEmoji}>📚</Text>
              <Text style={styles.actionText}>Flashcard</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Quiz', { nameIds: milestoneNameIds })}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[COLORS.quiz, COLORS.quiz + 'BB']}
              style={styles.actionGrad}
            >
              <Text style={styles.actionEmoji}>🎯</Text>
              <Text style={styles.actionText}>Quiz</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Memory', { nameIds: milestoneNameIds })}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[COLORS.memory, COLORS.memory + 'BB']}
              style={styles.actionGrad}
            >
              <Text style={styles.actionEmoji}>🧩</Text>
              <Text style={styles.actionText}>Hafıza</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── DİĞER KADEMELER ── */}
      <View style={styles.otherSection}>
        <Text style={styles.actionTitle}>Diğer Kademeler</Text>
        {SIYER_MILESTONES.filter((m) => m.id !== milestone.id).map((m, idx) => {
          const mIdx = SIYER_MILESTONES.findIndex((x) => x.id === m.id);
          const mDone = mIdx < completedMilestones;
          const mActive = mIdx === completedMilestones;
          return (
            <TouchableOpacity
              key={m.id}
              style={styles.otherRow}
              onPress={() => navigation.replace('SiyerDetail', { milestone: m, learnedCount })}
              activeOpacity={0.8}
            >
              <View style={[styles.otherNode, { backgroundColor: m.color + (mDone ? 'FF' : '44') }]}>
                <Text style={{ fontSize: 16 }}>{mDone ? '✅' : mActive ? m.emoji : '🔒'}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.otherTitle, { color: mDone || mActive ? COLORS.text : COLORS.textDim }]}>
                  {m.title} — {m.subtitle}
                </Text>
                <Text style={styles.otherDate}>{m.date}</Text>
              </View>
              <Text style={{ color: m.color, fontSize: 18 }}>›</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ height: SPACING.xxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },

  header: {
    alignItems: 'center',
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl + SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  headerEmoji: { fontSize: 72, marginBottom: SPACING.sm },
  headerTitle: { color: '#fff', fontSize: FONT_SIZE.xxl, fontWeight: '900', textAlign: 'center' },
  headerSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: FONT_SIZE.md, marginTop: 4, fontWeight: '600' },
  dateBadge: {
    marginTop: SPACING.md,
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  dateBadgeText: { color: '#fff', fontSize: FONT_SIZE.sm, fontWeight: '600' },
  statusBadge: {
    marginTop: SPACING.sm, borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  statusDone: { backgroundColor: 'rgba(39,174,96,0.4)' },
  statusActive: { backgroundColor: 'rgba(218,165,32,0.4)' },
  statusText: { color: '#fff', fontSize: FONT_SIZE.sm, fontWeight: '700' },
  progressRow: { marginTop: SPACING.md },
  progressText: { color: 'rgba(255,255,255,0.9)', fontSize: FONT_SIZE.sm, fontWeight: '700' },
  progressTrack: { width: '65%', height: 8, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: RADIUS.pill, marginTop: 6, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#fff', borderRadius: RADIUS.pill },

  storyCard: {
    margin: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    ...SHADOW.soft,
  },
  storyLabelRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginBottom: SPACING.md },
  storyLabelIcon: { fontSize: 18 },
  storyLabel: { color: COLORS.gold, fontSize: FONT_SIZE.sm, fontWeight: '800', letterSpacing: 0.5 },
  storyText: { color: COLORS.text, fontSize: FONT_SIZE.md, lineHeight: 27, fontWeight: '400' },

  actionSection: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.md },
  actionTitle: { color: COLORS.gold, fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: SPACING.md },
  actionRow: { flexDirection: 'row', gap: SPACING.sm },
  actionBtn: { flex: 1, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOW.soft },
  actionGrad: { alignItems: 'center', paddingVertical: SPACING.md },
  actionEmoji: { fontSize: 28 },
  actionText: { color: '#fff', fontSize: FONT_SIZE.xs, fontWeight: '800', marginTop: 4 },

  otherSection: { paddingHorizontal: SPACING.md },
  otherRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1.5, borderColor: COLORS.borderLight, ...SHADOW.soft,
  },
  otherNode: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  otherTitle: { fontSize: FONT_SIZE.sm, fontWeight: '700' },
  otherDate: { color: COLORS.textDim, fontSize: 11, marginTop: 2 },
});
