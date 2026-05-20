// Yardımcı fonksiyonlar - havuz oluşturma, karıştırma, soru üretimi
import { ESMAUL_HUSNA } from '../data/esmaulHusna';

// Fisher-Yates karıştırma
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Öğrenildi filtresine göre aktif havuzu döner
// includeLearned=true ise tüm 99 isim, false ise sadece öğrenilmemişler
export function getActivePool(learnedIds, includeLearned) {
  if (includeLearned) return ESMAUL_HUSNA;
  const filtered = ESMAUL_HUSNA.filter((n) => !learnedIds.includes(n.id));
  // Hepsi öğrenildiyse tam listeyi dön (kullanıcı boş kalmasın)
  return filtered.length === 0 ? ESMAUL_HUSNA : filtered;
}

// Çoktan seçmeli quiz sorusu üret
// type: 'arabicToMeaning' | 'meaningToArabic' | 'latinToMeaning'
export function buildQuizQuestion(pool, allNames, type = 'arabicToMeaning') {
  const correct = pool[Math.floor(Math.random() * pool.length)];
  // 3 yanlış cevap tüm listeden alınır (zorluğu korumak için)
  const distractors = shuffle(allNames.filter((n) => n.id !== correct.id)).slice(0, 3);
  const options = shuffle([correct, ...distractors]);

  let prompt;
  let answerKey;
  let optionKey;
  switch (type) {
    case 'meaningToArabic':
      prompt = correct.meaning;
      answerKey = 'meaning';
      optionKey = 'arabic';
      break;
    case 'latinToMeaning':
      prompt = correct.latin;
      answerKey = 'latin';
      optionKey = 'meaning';
      break;
    case 'arabicToMeaning':
    default:
      prompt = correct.arabic;
      answerKey = 'arabic';
      optionKey = 'meaning';
      break;
  }

  return {
    prompt,
    correctId: correct.id,
    correct,
    options,
    answerKey,
    optionKey,
    type,
  };
}

// Hafıza oyunu için kart çifti seti üret (n çift)
export function buildMemoryPairs(pool, pairCount = 6) {
  const selected = shuffle(pool).slice(0, Math.min(pairCount, pool.length));
  const cards = [];
  selected.forEach((name) => {
    cards.push({
      key: `a-${name.id}`,
      pairId: name.id,
      face: 'arabic',
      content: name.arabic,
      latin: name.latin,
      meaning: name.meaning,
    });
    cards.push({
      key: `m-${name.id}`,
      pairId: name.id,
      face: 'meaning',
      content: name.meaning,
      latin: name.latin,
      meaning: name.meaning,
    });
  });
  return shuffle(cards);
}

// İlerleme yüzdesi
export function progressPercent(learnedIds) {
  return Math.round((learnedIds.length / ESMAUL_HUSNA.length) * 100);
}
