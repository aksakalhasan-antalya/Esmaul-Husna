// Kalıcı depolama: AsyncStorage üzerinden
// - learnedIds: öğrenildi olarak işaretlenen isimlerin id seti
// - stats: quiz/eşleştirme skorları, deneme sayıları
// - lastSeen: flashcard'da en son nerede kaldığı

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  LEARNED: '@esmaul/learned',
  STATS: '@esmaul/stats',
  LAST_SEEN: '@esmaul/lastSeen',
  SETTINGS: '@esmaul/settings',
};

const DEFAULT_STATS = {
  quizTotal: 0,
  quizCorrect: 0,
  matchGamesPlayed: 0,
  matchBestTime: null, // saniye
  flashcardViews: 0,
};

const DEFAULT_SETTINGS = {
  excludeLearned: false, // true → öğrenilenler havuzdan çıkar
  shuffleEnabled: true,
};

// ---------- Öğrenilenler ----------
export async function getLearned() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LEARNED);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch (e) {
    return new Set();
  }
}

export async function saveLearned(learnedSet) {
  await AsyncStorage.setItem(KEYS.LEARNED, JSON.stringify([...learnedSet]));
}

export async function toggleLearned(id) {
  const set = await getLearned();
  if (set.has(id)) set.delete(id);
  else set.add(id);
  await saveLearned(set);
  return set;
}

// ---------- İstatistikler ----------
export async function getStats() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.STATS);
    return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) } : { ...DEFAULT_STATS };
  } catch (e) {
    return { ...DEFAULT_STATS };
  }
}

export async function updateStats(patch) {
  const current = await getStats();
  const next = { ...current, ...patch };
  await AsyncStorage.setItem(KEYS.STATS, JSON.stringify(next));
  return next;
}

export async function recordQuizAnswer(isCorrect) {
  const s = await getStats();
  return updateStats({
    quizTotal: s.quizTotal + 1,
    quizCorrect: s.quizCorrect + (isCorrect ? 1 : 0),
  });
}

export async function recordMatchGame(seconds) {
  const s = await getStats();
  return updateStats({
    matchGamesPlayed: s.matchGamesPlayed + 1,
    matchBestTime:
      s.matchBestTime == null ? seconds : Math.min(s.matchBestTime, seconds),
  });
}

// ---------- Ayarlar ----------
export async function getSettings() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch (e) {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(patch) {
  const current = await getSettings();
  const next = { ...current, ...patch };
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(next));
  return next;
}

// ---------- Tüm veriyi sıfırla ----------
export async function resetAll() {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
