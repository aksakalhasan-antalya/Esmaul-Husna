// Kalıcı depolama - AsyncStorage üzerinden
// "öğrendim" işaretleri ve skorlar burada saklanır
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  LEARNED: '@esmaul:learned',
  SCORES: '@esmaul:scores',
  SETTINGS: '@esmaul:settings',
  CELEBRATED: '@esmaul:celebrated', // kutlanan milestone id'leri (number[])
};

const DEFAULT_SCORES = {
  quiz: { best: 0, totalQuestions: 0, correct: 0 },
  memory: { bestMoves: null, plays: 0 },
  flashcard: { viewed: 0 },
};

const DEFAULT_SETTINGS = {
  includeLearned: false, // varsayılan: öğrenilenleri loop dışında tut
};

// --- ÖĞRENİLEN İSİMLER ---
export async function getLearnedIds() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LEARNED);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export async function setLearnedIds(ids) {
  try {
    await AsyncStorage.setItem(KEYS.LEARNED, JSON.stringify(ids));
  } catch (e) {}
}

export async function toggleLearned(id) {
  const current = await getLearnedIds();
  const next = current.includes(id)
    ? current.filter((x) => x !== id)
    : [...current, id];
  await setLearnedIds(next);
  return next;
}

export async function resetLearned() {
  await AsyncStorage.removeItem(KEYS.LEARNED);
}

// --- SKORLAR ---
export async function getScores() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SCORES);
    return raw ? { ...DEFAULT_SCORES, ...JSON.parse(raw) } : DEFAULT_SCORES;
  } catch (e) {
    return DEFAULT_SCORES;
  }
}

export async function updateQuizScore({ correct, totalQuestions }) {
  const scores = await getScores();
  const accuracy = correct / Math.max(1, totalQuestions);
  const prevAccuracy = scores.quiz.totalQuestions
    ? scores.quiz.correct / scores.quiz.totalQuestions
    : 0;
  const newScores = {
    ...scores,
    quiz: {
      best: Math.max(scores.quiz.best || 0, accuracy),
      totalQuestions: (scores.quiz.totalQuestions || 0) + totalQuestions,
      correct: (scores.quiz.correct || 0) + correct,
    },
  };
  await AsyncStorage.setItem(KEYS.SCORES, JSON.stringify(newScores));
  return newScores;
}

export async function updateMemoryScore({ moves }) {
  const scores = await getScores();
  const prevBest = scores.memory.bestMoves;
  const newBest = prevBest == null ? moves : Math.min(prevBest, moves);
  const newScores = {
    ...scores,
    memory: {
      bestMoves: newBest,
      plays: (scores.memory.plays || 0) + 1,
    },
  };
  await AsyncStorage.setItem(KEYS.SCORES, JSON.stringify(newScores));
  return newScores;
}

export async function incrementFlashcardViewed() {
  const scores = await getScores();
  const newScores = {
    ...scores,
    flashcard: { viewed: (scores.flashcard?.viewed || 0) + 1 },
  };
  await AsyncStorage.setItem(KEYS.SCORES, JSON.stringify(newScores));
}

export async function resetScores() {
  await AsyncStorage.removeItem(KEYS.SCORES);
}

// --- AYARLAR ---
export async function getSettings() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
}

export async function setSettings(patch) {
  const current = await getSettings();
  const next = { ...current, ...patch };
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(next));
  return next;
}

// --- MİLESTONE KUTLAMA ---
export async function getCelebratedMilestoneIds() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.CELEBRATED);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

// Yeni açılan milestone'un 0-tabanlı indexini döner; yoksa -1
export async function getNewMilestoneIndex(newLearnedCount) {
  const celebratedIds = await getCelebratedMilestoneIds();
  const completedCount = Math.min(11, Math.floor(newLearnedCount / 9));
  if (completedCount > 0 && completedCount > celebratedIds.length) {
    return celebratedIds.length;
  }
  return -1;
}

export async function markMilestoneCelebrated(id) {
  try {
    const current = await getCelebratedMilestoneIds();
    if (!current.includes(id)) {
      await AsyncStorage.setItem(KEYS.CELEBRATED, JSON.stringify([...current, id]));
    }
  } catch (e) {}
}

export async function resetAll() {
  await Promise.all([
    AsyncStorage.removeItem(KEYS.LEARNED),
    AsyncStorage.removeItem(KEYS.SCORES),
    AsyncStorage.removeItem(KEYS.SETTINGS),
    AsyncStorage.removeItem(KEYS.CELEBRATED),
  ]);
}
