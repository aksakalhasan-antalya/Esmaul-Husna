// Yardımcı fonksiyonlar: karıştırma, quiz seçeneği üretme, deck filtreleme

import { ESMAUL_HUSNA } from '../data/esmaulHusna';

export function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Aktif deck'i döndürür.
 * @param {Set<number>} learnedIds - öğrenildi olarak işaretlenenler
 * @param {boolean} excludeLearned - true → öğrenilenleri çıkar
 */
export function buildDeck(learnedIds, excludeLearned) {
  if (!excludeLearned) return [...ESMAUL_HUSNA];
  const filtered = ESMAUL_HUSNA.filter((n) => !learnedIds.has(n.id));
  // Hepsi öğrenildiyse yine tüm seriyi göster (kullanıcı kapansın isterse seçer)
  return filtered.length === 0 ? [...ESMAUL_HUSNA] : filtered;
}

/**
 * Çoktan seçmeli quiz için 4 şık üretir (1 doğru + 3 yanıltıcı).
 * Yanıltıcıları tüm isim havuzundan seçer (deck'ten değil) — zorluk için.
 */
export function makeQuizChoices(correctName) {
  const wrong = shuffle(
    ESMAUL_HUSNA.filter((n) => n.id !== correctName.id)
  ).slice(0, 3);
  return shuffle([correctName, ...wrong]);
}

/**
 * Hafıza eşleştirme için N çift kart hazırlar.
 * Her isim 2 karta dönüşür: biri Arapça/Latin, biri anlam.
 */
export function buildMatchCards(deck, pairCount = 6) {
  const chosen = shuffle(deck).slice(0, pairCount);
  const cards = [];
  chosen.forEach((name) => {
    cards.push({
      key: `n-${name.id}`,
      pairId: name.id,
      type: 'name',
      arabic: name.arabic,
      latin: name.latin,
    });
    cards.push({
      key: `m-${name.id}`,
      pairId: name.id,
      type: 'meaning',
      meaning: name.meaning,
    });
  });
  return shuffle(cards);
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
