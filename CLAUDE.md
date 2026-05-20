# Esmaü'l Hüsna - Claude Code Rehberi

Bu dosya Claude Code için proje rehberidir. Mimari, konvansiyonlar ve yapılacaklar listesi burada.

## Proje Özeti

Esmaü'l Hüsna'nın (Allah'ın 99 ismi) eğlenerek öğrenildiği bir React Native + Expo mobil uygulaması. Tamamen offline, kalıcı ilerleme takibi, üç oyun modu (Flashcard, Quiz, Hafıza Eşleştirme).

## Teknoloji Yığını

- **Framework**: React Native 0.74 + Expo SDK 51
- **Navigasyon**: @react-navigation/native + native-stack
- **Depolama**: @react-native-async-storage/async-storage (cihaz local)
- **Dil**: JavaScript (TypeScript'e ihtiyaç duyulursa migrate edilebilir)
- **Platform**: iOS + Android (cross-platform tek kod tabanı)

## Dizin Yapısı

```
esmaul-husna-app/
├── App.js                          # Giriş - SafeArea + NavigationContainer
├── app.json                        # Expo yapılandırması
├── package.json
├── babel.config.js
├── assets/                         # icon, splash (kullanıcı eklemeli)
└── src/
    ├── data/
    │   └── esmaulHusna.js          # 99 isim - arabic/latin/meaning/description
    ├── theme/
    │   └── theme.js                # COLORS, SPACING, RADIUS, FONT_SIZE, SHADOW
    ├── storage/
    │   └── storage.js              # AsyncStorage wrapper - learned, scores, settings
    ├── utils/
    │   └── gameLogic.js            # shuffle, getActivePool, buildQuizQuestion, buildMemoryPairs
    ├── components/
    │   └── UI.js                   # PrimaryButton, ProgressBar, Card, SectionTitle
    ├── navigation/
    │   └── AppNavigator.js         # Stack navigator
    └── screens/
        ├── HomeScreen.js           # Ana menü + ilerleme + mod seçimi
        ├── FlashcardScreen.js      # Kart çevirme + öğrendim işareti
        ├── QuizScreen.js           # 10 soruluk çoktan seçmeli
        ├── MemoryScreen.js         # 6 çift hafıza eşleştirme
        └── ProgressScreen.js       # 99 isim listesi + filtre + toggle
```

## Veri Modeli

`ESMAUL_HUSNA` her giriş:
```js
{ id: 1, arabic: 'الرَّحْمٰنُ', latin: 'Er-Rahmân', meaning: 'Esirgeyen...', description: '...' }
```

## Depolama Anahtarları (AsyncStorage)

- `@esmaul:learned` → `number[]` (öğrenilen isim id'leri)
- `@esmaul:scores` → `{ quiz: {best, totalQuestions, correct}, memory: {bestMoves, plays}, flashcard: {viewed} }`
- `@esmaul:settings` → `{ includeLearned: boolean }`

## Önemli Mantık

### "Öğrenilenleri loop dışında tut" davranışı
- `getActivePool(learnedIds, includeLearned)` `utils/gameLogic.js` içinde.
- `includeLearned=false` (varsayılan): öğrenilmemiş isimler üzerinden çalış
- `includeLearned=true`: tüm 99 isim üzerinden çalış
- Tüm isimler öğrenilmişse otomatik tam listeye düşer (kullanıcı boş kalmasın)

### Quiz soru çeşitliliği
- 3 tip rotasyonu: `arabicToMeaning`, `meaningToArabic`, `latinToMeaning`
- `QUESTIONS_PER_ROUND = 10` (QuizScreen.js içinde)
- Yanıltıcı seçenekler (distractor) **tüm 99 isim** havuzundan çekilir - zorluk korunsun diye

### Hafıza oyunu
- `PAIR_COUNT = 6` çift (12 kart, 3x4 grid)
- Bir çift = ismin arabic kartı + meaning kartı

## Stil Konvansiyonları

- Renkler/spacing/radius için **mutlaka** `theme/theme.js` token'larını kullan, hardcoded değer yazma
- Arapça metinlerde `writingDirection: 'rtl'` ekle
- Yeni ekran eklerken `AppNavigator.js` içine register et
- Async fonksiyonlarda hata yutma yerine `try/catch` ile boş array/null dön (storage.js zaten bu şekilde)

## Yapılacaklar / Geliştirme Fikirleri

### Kısa vadeli
- [ ] `assets/icon.png`, `assets/splash.png`, `assets/adaptive-icon.png`, `assets/favicon.png` ekle (Expo otomatik üretebilir: `npx expo install expo-splash-screen`)
- [ ] Custom Arapça font ekle (örn. Amiri veya Scheherazade New) - `expo-font` ile
- [ ] Türkçe başlık fontu (örn. PT Serif veya Spectral) için aynı yöntem
- [ ] Flashcard'a "kart çevirme" animasyonu (`react-native-reanimated`)
- [ ] Quiz sonu istatistik grafiği

### Orta vadeli
- [ ] Sesli okuma (Türkçe okunuş için `expo-speech`, Arapça için ses dosyaları)
- [ ] Günlük hatırlatma bildirimleri (`expo-notifications`)
- [ ] Zorluk seviyeleri (Kolay: 4 şık → Zor: 6 şık, zaman sınırı, vs.)
- [ ] "Yazarak cevapla" 4. mod (klavye girişi + yakın eşleşme tolerans)
- [ ] Spaced repetition (SM-2 algoritması) - "öğrenildi" kararı otomatik

### Uzun vadeli
- [ ] Çoklu kullanıcı / profil
- [ ] İstatistik panosu (en zor isimler, en hızlı eşleşmeler, vs.)
- [ ] Paylaşılabilir başarı rozetleri
- [ ] Android Widget (günün ismi)

## Kurulum & Çalıştırma

```bash
npm install
npx expo start
```

Telefonda **Expo Go** uygulamasını aç, QR kodu okut. Veya:
- `i` → iOS simülatör (Mac + Xcode gerekli)
- `a` → Android emülatör
- `w` → web tarayıcı

## Build (production)

EAS Build önerilir:
```bash
npm install -g eas-cli
eas login
eas build --platform android
eas build --platform ios
```

## Notlar

- 99 ismin verisi Tirmizi rivayetine göre yaygın olarak kabul edilen sıradadır. Akademik/dini tartışmalı sıralamalar için kaynak belirten bir referans dosyası ileride eklenebilir.
- Uygulama tamamen offline çalışır; ileride bir API eklenecekse `src/api/` dizini açılıp `services/` pattern'i izlenebilir.
