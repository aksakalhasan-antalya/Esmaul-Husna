// Tema: Geleneksel İslâm sanatından ilhamla modern, sakin bir estetik
// Gece lacivertisi + altın aksanlar + sıcak kâğıt tonları

export const colors = {
  // Ana palet
  bg: '#0F1B2D',           // Gece lacivertisi (ana arkaplan)
  bgElevated: '#172538',   // Kart arkaplanı
  bgSoft: '#1F2D44',       // Yumuşak vurgu

  // Aksan
  gold: '#D4AF6E',         // Altın
  goldSoft: '#E8C896',     // Yumuşak altın
  goldDeep: '#A8864A',     // Koyu altın

  // Metin
  text: '#F5EBD7',         // Sıcak fildişi
  textMuted: '#A89D85',    // Soluk
  textDim: '#6B6354',      // En soluk

  // Durum
  success: '#7FB069',      // Yeşil (doğru)
  error: '#D87060',        // Mercan (yanlış)
  learned: '#D4AF6E',      // Altın (öğrenildi)

  // Çizgi
  border: '#2A3850',
  borderGold: '#5C4A2E',
};

export const typography = {
  // Display font: Amiri (Arapça için ideal, klasik)
  // Body font: Cormorant Garamond (zarif serif)
  // UI font: Inter fallback olarak system
  arabic: 'Amiri_700Bold',
  arabicRegular: 'Amiri_400Regular',
  display: 'CormorantGaramond_600SemiBold',
  displayItalic: 'CormorantGaramond_500Medium_Italic',
  body: 'CormorantGaramond_400Regular',
  ui: 'System',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  pill: 999,
};

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: {
    shadowColor: '#D4AF6E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
};
