import React, { useEffect, useRef } from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity,
  Animated, Dimensions, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZE, SHADOW } from '../theme/theme';

const { height: SH } = Dimensions.get('window');

const PARTICLES = [
  { emoji: '⭐', x: '8%',  size: 24, delay: 0,   dur: 1900 },
  { emoji: '✨', x: '18%', size: 18, delay: 100, dur: 1600 },
  { emoji: '🌟', x: '30%', size: 28, delay: 50,  dur: 2100 },
  { emoji: '🎉', x: '45%', size: 22, delay: 180, dur: 1700 },
  { emoji: '💫', x: '60%', size: 26, delay: 70,  dur: 2000 },
  { emoji: '⭐', x: '72%', size: 18, delay: 140, dur: 1800 },
  { emoji: '✨', x: '84%', size: 22, delay: 30,  dur: 1500 },
  { emoji: '🌟', x: '93%', size: 20, delay: 220, dur: 1900 },
  { emoji: '🎉', x: '24%', size: 26, delay: 280, dur: 2200 },
  { emoji: '💫', x: '55%', size: 16, delay: 160, dur: 1650 },
  { emoji: '⭐', x: '38%', size: 30, delay: 90,  dur: 2300 },
  { emoji: '✨', x: '68%', size: 16, delay: 240, dur: 1450 },
];

export default function MilestoneCelebration({ visible, milestone, onDismiss }) {
  const particles = useRef(
    PARTICLES.map(() => ({
      y: new Animated.Value(0),
      opacity: new Animated.Value(0),
      rotate: new Animated.Value(0),
    }))
  ).current;

  useEffect(() => {
    if (!visible || !milestone) return;

    particles.forEach((p, i) => {
      p.y.setValue(0);
      p.opacity.setValue(0);
      p.rotate.setValue(0);
    });

    const anims = particles.map((p, i) => {
      const { delay, dur } = PARTICLES[i];
      return Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(p.opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
          Animated.timing(p.y,       { toValue: 1, duration: dur,  useNativeDriver: true }),
          Animated.timing(p.rotate,  { toValue: 1, duration: dur,  useNativeDriver: true }),
        ]),
        Animated.timing(p.opacity, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]);
    });

    Animated.stagger(25, anims).start();
  }, [visible, milestone]);

  if (!milestone) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>

        {/* ── KONFETI ── */}
        {particles.map((p, i) => {
          const translateY = p.y.interpolate({ inputRange: [0, 1], outputRange: [-60, SH + 60] });
          const rotate = p.rotate.interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', i % 2 === 0 ? '360deg' : '-360deg'],
          });
          return (
            <Animated.Text
              key={i}
              style={[
                styles.particle,
                { left: PARTICLES[i].x, fontSize: PARTICLES[i].size },
                { opacity: p.opacity, transform: [{ translateY }, { rotate }] },
              ]}
            >
              {PARTICLES[i].emoji}
            </Animated.Text>
          );
        })}

        {/* ── KART ── */}
        <View style={styles.card}>
          {/* Header gradient */}
          <LinearGradient
            colors={[milestone.color, milestone.color + 'BB', milestone.colorBg]}
            style={styles.header}
          >
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>🎉  YENİ KADEME AÇILDI!</Text>
            </View>
            <Text style={styles.emoji}>{milestone.emoji}</Text>
            <Text style={styles.title}>{milestone.title}</Text>
            <Text style={styles.subtitle}>{milestone.subtitle}</Text>
            <View style={styles.datePill}>
              <Text style={styles.datePillText}>🗓️  {milestone.date}</Text>
            </View>
          </LinearGradient>

          {/* Hikaye */}
          <ScrollView
            style={styles.storyScroll}
            contentContainerStyle={styles.storyContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.storyLabel}>📜  Bu dönemde neler yaşandı?</Text>
            <Text style={styles.storyText}>{milestone.story}</Text>
          </ScrollView>

          {/* Buton */}
          <TouchableOpacity onPress={onDismiss} activeOpacity={0.85} style={styles.btnWrap}>
            <LinearGradient
              colors={[milestone.color, milestone.color + 'CC']}
              style={styles.btn}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.btnText}>Harika! Devam et  →</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(7,24,16,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  particle: {
    position: 'absolute',
    top: 0,
  },

  card: {
    width: '100%',
    maxHeight: SH * 0.80,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOW.card,
  },

  header: {
    alignItems: 'center',
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  newBadge: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    marginBottom: SPACING.md,
  },
  newBadgeText: { color: '#fff', fontSize: FONT_SIZE.xs, fontWeight: '900', letterSpacing: 1.5 },
  emoji: { fontSize: 72, marginBottom: SPACING.sm },
  title: { color: '#fff', fontSize: FONT_SIZE.xxl, fontWeight: '900', textAlign: 'center' },
  subtitle: { color: 'rgba(255,255,255,0.85)', fontSize: FONT_SIZE.md, fontWeight: '600', marginTop: 4, textAlign: 'center' },
  datePill: {
    marginTop: SPACING.sm,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  datePillText: { color: '#fff', fontSize: FONT_SIZE.sm, fontWeight: '600' },

  storyScroll: { maxHeight: 190 },
  storyContent: { padding: SPACING.lg },
  storyLabel: { color: COLORS.gold, fontSize: FONT_SIZE.sm, fontWeight: '800', marginBottom: SPACING.sm },
  storyText: { color: COLORS.text, fontSize: FONT_SIZE.md, lineHeight: 26 },

  btnWrap: { margin: SPACING.md, marginTop: 0 },
  btn: { borderRadius: RADIUS.pill, paddingVertical: SPACING.md, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: FONT_SIZE.md, fontWeight: '800', letterSpacing: 0.5 },
});
