import React, { useState } from 'react';
import { View, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Circle, G, Text as SvgText } from 'react-native-svg';
import { SIYER_MILESTONES } from '../data/siyerData';

const IMG_W = 1086;
const IMG_H = 1448;

// Orijinal 1086×1448 görüntüdeki numbered circle merkez koordinatları
// (darkest-cluster analizi ile piksel düzeyinde rafine edildi)
const NODE_POS_ORIG = [
  { x: 155, y: 233 },  // 1  Doğum
  { x: 90,  y: 460 },  // 2  İlk Vahiy
  { x: 90,  y: 600 },  // 3  Davet
  { x: 120, y: 860 },  // 4  Habeşistan
  { x: 105, y: 1040 }, // 5  Taif
  { x: 650, y: 320 },  // 6  Hicret
  { x: 666, y: 457 },  // 7  Medine
  { x: 648, y: 632 },  // 8  Gazveler
  { x: 619, y: 797 },  // 9  Hudeybiye
  { x: 601, y: 973 },  // 10 Fetih
  { x: 461, y: 1129 }, // 11 Veda
];

export default function JourneyMap({ learnedCount, onMilestonePress }) {
  // onLayout'tan gelen gerçek piksel boyutları (node scaling için)
  const [dims, setDims] = useState({ width: 0, height: 0 });
  const completedCount = Math.min(11, Math.floor(learnedCount / 9));

  const handleLayout = ({ nativeEvent: { layout } }) => {
    if (layout.width > 0 && layout.height > 0) {
      setDims({ width: layout.width, height: layout.height });
    }
  };

  // Orijinal koordinatları render boyutuna ölçekle
  const scaled = dims.width > 0
    ? NODE_POS_ORIG.map((p) => ({
        x: (p.x / IMG_W) * dims.width,
        y: (p.y / IMG_H) * dims.height,
      }))
    : [];

  return (
    <View style={styles.wrapper} onLayout={handleLayout}>
      {/* Gerçek siyer haritası görseli — aspectRatio konteyneri doldurur */}
      <Image
        source={require('../../assets/siyer.png')}
        style={styles.mapImage}
        resizeMode="stretch"
      />

      {/* Durum göstergeleri — sadece dims hazır olunca render et */}
      {scaled.length > 0 && (
        <Svg style={StyleSheet.absoluteFill} width={dims.width} height={dims.height}>
          {SIYER_MILESTONES.map((m, idx) => {
            const pos = scaled[idx];
            const isCompleted = idx < completedCount;
            const isActive    = idx === completedCount && completedCount < 11;
            const isLocked    = idx > completedCount;

            if (isLocked) {
              return (
                <G key={m.id}>
                  <Circle cx={pos.x} cy={pos.y} r="18" fill="#000" fillOpacity="0.50" />
                  <SvgText x={pos.x} y={pos.y + 6} fontSize="15" textAnchor="middle">🔒</SvgText>
                </G>
              );
            }
            if (isCompleted) {
              return (
                <G key={m.id}>
                  <Circle cx={pos.x} cy={pos.y} r="18"
                    fill="#0B5E38" fillOpacity="0.80"
                    stroke="#27AE60" strokeWidth="2.5"
                  />
                  <SvgText x={pos.x} y={pos.y + 6} fontSize="15" textAnchor="middle">✅</SvgText>
                </G>
              );
            }
            if (isActive) {
              return (
                <G key={m.id}>
                  <Circle cx={pos.x} cy={pos.y} r="18"
                    fill="#7A5400" fillOpacity="0.90"
                    stroke="#FFD700" strokeWidth="3"
                  />
                  <SvgText x={pos.x} y={pos.y + 6} fontSize="15" textAnchor="middle">{m.emoji}</SvgText>
                </G>
              );
            }
            return null;
          })}
        </Svg>
      )}

      {/* Dokunma alanları */}
      {scaled.map((pos, idx) => {
        const m = SIYER_MILESTONES[idx];
        const isLocked = idx > completedCount;
        return (
          <TouchableOpacity
            key={m.id}
            style={[styles.nodeTouch, { left: pos.x - 26, top: pos.y - 26 }]}
            onPress={() => !isLocked && onMilestonePress(m)}
            activeOpacity={isLocked ? 1 : 0.7}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    // aspectRatio ile yükseklik otomatik, resizeMode="stretch" tam doldurur
    aspectRatio: IMG_W / IMG_H,
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  nodeTouch: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
  },
});
