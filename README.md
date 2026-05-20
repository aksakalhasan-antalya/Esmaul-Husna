# Esmaü'l Hüsna — Öğrenme Oyunu

Allah'ın 99 ismini eğlenerek öğrenmek için React Native + Expo mobil uygulaması. iOS ve Android'de tek kod tabanıyla çalışır. Tamamen offline.

## Özellikler

- **Flashcard modu**: Kartı çevir, ismi gör → tekrar çevir, anlamı gör. "Öğrendim" işaretleyebilirsin.
- **Quiz modu**: 10 soruluk çoktan seçmeli. Arapça → anlam, anlam → Arapça, okunuş → anlam soru tipleri rotasyonu.
- **Hafıza eşleştirme**: 6 çift kart, isim ile anlamını eşleştir.
- **İlerleme takibi**: Kalıcı (cihazda saklı) — kapatıp açtığında devam eder.
- **"Öğrendim" filtresi**: Öğrendiklerini havuz dışında tut, yalnız bilmediklerine odaklan. İstersen tüm 99 ismi her zaman görebilirsin.
- **Tüm 99 isim listesi**: Arama/filtre, tek dokunuşla öğrenildi işareti.

## Hızlı Başlangıç

### 1. Bağımlılıkları yükle

```bash
cd esmaul-husna-app
npm install
```

### 2. Çalıştır

```bash
npx expo start
```

Çıkan QR kodu telefonunda **Expo Go** uygulamasıyla okut. Alternatif:

- `i` → iOS Simülatör (Mac + Xcode gerekli)
- `a` → Android Emülatör (Android Studio gerekli)
- `w` → Web tarayıcı (sınırlı, mobile-first tasarlandı)

### Expo Go indirme linkleri

- iOS: App Store → "Expo Go"
- Android: Play Store → "Expo Go"

## Claude Code ile Geliştirme

Proje kök dizininde `CLAUDE.md` dosyası var — mimari, konvansiyonlar ve yapılacaklar listesi. Claude Code bu dosyayı otomatik okuyup proje bağlamında çalışır.

```bash
cd esmaul-husna-app
claude
```

İçeride şunu deneyebilirsin:
- "Flashcard'a kart çevirme animasyonu ekle"
- "Türkçe okunuş için expo-speech ile sesli okuma ekle"
- "Spaced repetition (SM-2) algoritması kur"

## Dizin Yapısı (kısa)

```
src/
├── data/esmaulHusna.js          # 99 isim veri seti
├── theme/                       # Renk/tipografi tokenları
├── storage/                     # AsyncStorage wrapper
├── utils/                       # Oyun mantığı
├── components/                  # Ortak UI
├── navigation/                  # Stack navigator
└── screens/                     # Home, Flashcard, Quiz, Memory, Progress
```

Detay için `CLAUDE.md`.

## Lisans & İçerik Notu

99 ismin Arapça yazılışları, okunuşları ve Türkçe anlamları yaygın olarak kabul edilen kaynaklara dayanmaktadır (Tirmizi rivayetindeki sıra). Anlam ve açıklamalar kısa öğrenme amaçlı özetlerdir; daha geniş tefsir için akademik kaynaklara başvurulması önerilir.

Kod MIT lisansı altındadır.
