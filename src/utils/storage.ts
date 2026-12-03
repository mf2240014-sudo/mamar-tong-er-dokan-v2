import { HighScoreEntry } from '../types/game';

const HIGH_SCORES_KEY = 'mamar_stall_highscores_v1';
const PLAYER_NAME_KEY = 'mamar_stall_player_name_v1';
const PLAYER_NAME_SET_KEY = 'mamar_stall_player_name_set_v1';
const CAREER_CASH_KEY = 'mamar_stall_career_cash_v1';

export const DEFAULT_PLAYER_NAME = 'মামা';

export interface LevelDef {
  level: number;
  minCash: number;
  titleBn: string;
}

export const LOBBY_LEVELS: LevelDef[] = [
  { level: 1, minCash: 0, titleBn: 'নতুন দোকানদার' },
  { level: 2, minCash: 150, titleBn: 'চায়ের কারিগর' },
  { level: 3, minCash: 400, titleBn: 'সিঙ্গারা মাস্টার' },
  { level: 4, minCash: 800, titleBn: 'গলির প্রিয় মামা' },
  { level: 5, minCash: 1400, titleBn: 'মালাই চা ওস্তাদ' },
  { level: 6, minCash: 2200, titleBn: 'মহল্লার হিরো' },
  { level: 7, minCash: 3200, titleBn: 'বর্ষার চ্যাম্পিয়ন' },
  { level: 8, minCash: 4500, titleBn: 'ঢাকার সুপারস্টার' },
  { level: 9, minCash: 6200, titleBn: 'মহাগুরু দোকানদার' },
  { level: 10, minCash: 8500, titleBn: 'টং কিং' },
];

export interface LobbyLevelInfo {
  level: number;
  titleBn: string;
  badgeLabel: string;
  currentCash: number;
  nextLevelCash: number | null;
  progressPct: number;
  isMaxLevel: boolean;
}

export function hasSavedPlayerName(): boolean {
  try {
    const stored = (localStorage.getItem(PLAYER_NAME_KEY) || '').trim();
    if (!stored) return false;
    if (localStorage.getItem(PLAYER_NAME_SET_KEY) === 'true') return true;
    return stored !== DEFAULT_PLAYER_NAME;
  } catch {
    return false;
  }
}

export function getSavedPlayerName(): string {
  try {
    const stored = (localStorage.getItem(PLAYER_NAME_KEY) || '').trim();
    return stored || '';
  } catch {
    return '';
  }
}

export function savePlayerName(name: string): string {
  const cleaned = name.replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!cleaned) return '';
  try {
    localStorage.setItem(PLAYER_NAME_KEY, cleaned);
    localStorage.setItem(PLAYER_NAME_SET_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
  return cleaned;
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

export function getCareerTotalCash(): number {
  try {
    const raw = localStorage.getItem(CAREER_CASH_KEY);
    const stored = raw ? Number(raw) : 0;
    const validStored = Number.isFinite(stored) && stored > 0 ? stored : 0;
    const scoresSum = loadHighScores().reduce((sum, item) => sum + (item.totalTaka || 0), 0);
    return Math.max(validStored, scoresSum);
  } catch {
    return 0;
  }
}

export function addCareerCash(earnedTaka: number): number {
  if (earnedTaka <= 0) return getCareerTotalCash();
  const next = getCareerTotalCash() + earnedTaka;
  try {
    localStorage.setItem(CAREER_CASH_KEY, String(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function getLobbyLevelInfo(totalCash: number): LobbyLevelInfo {
  const safeCash = Math.max(0, totalCash);
  let current = LOBBY_LEVELS[0];
  let next: LevelDef | null = LOBBY_LEVELS[1] || null;

  for (let i = 0; i < LOBBY_LEVELS.length; i++) {
    if (safeCash >= LOBBY_LEVELS[i].minCash) {
      current = LOBBY_LEVELS[i];
      next = LOBBY_LEVELS[i + 1] || null;
    }
  }

  const isMaxLevel = next === null;
  let progressPct = 100;
  if (next) {
    const span = Math.max(1, next.minCash - current.minCash);
    progressPct = Math.min(100, Math.max(0, ((safeCash - current.minCash) / span) * 100));
  }

  return {
    level: current.level,
    titleBn: current.titleBn,
    badgeLabel: `LV. ${current.level} - ${current.titleBn}`,
    currentCash: safeCash,
    nextLevelCash: next ? next.minCash : null,
    progressPct,
    isMaxLevel,
  };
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
    localStorage.removeItem(CAREER_CASH_KEY);
  } catch {
    // Ignore storage errors
  }
}
