import { HighScoreEntry } from '../types/game';

const HIGH_SCORES_KEY = 'mamar_stall_highscores_v1';
const PLAYER_NAME_KEY = 'mamar_stall_player_name_v1';

export function getSavedPlayerName(): string {
  try {
    return localStorage.getItem(PLAYER_NAME_KEY) || 'মামার স্পেশাল';
  } catch {
    return 'মামার স্পেশাল';
  }
}

export function savePlayerName(name: string): void {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, name.trim() || 'মামার স্পেশাল');
  } catch {
    // Ignore storage errors
  }
}

export function loadHighScores(): HighScoreEntry[] {
  try {
    const raw = localStorage.getItem(HIGH_SCORES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e): e is HighScoreEntry =>
          typeof e === 'object' &&
          e !== null &&
          typeof e.totalTaka === 'number' &&
          typeof e.dayReached === 'number'
      )
      .sort((a, b) => b.totalTaka - a.totalTaka)
      .slice(0, 8);
  } catch {
    return [];
  }
}

export function saveHighScore(
  entry: Omit<HighScoreEntry, 'id' | 'dateISO'>
): HighScoreEntry[] {
  if (entry.totalTaka <= 0) return loadHighScores();
  const existing = loadHighScores();
  const newItem: HighScoreEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dateISO: new Date().toISOString(),
  };
  const updated = [...existing, newItem]
    .sort(
      (a, b) =>
        b.totalTaka - a.totalTaka ||
        (b.respectPoints || 0) - (a.respectPoints || 0) ||
        b.servedCount - a.servedCount
    )
    .slice(0, 8);
  try {
    localStorage.setItem(HIGH_SCORES_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function clearHighScores(): void {
  try {
    localStorage.removeItem(HIGH_SCORES_KEY);
  } catch {
    // Ignore storage errors
  }
}
