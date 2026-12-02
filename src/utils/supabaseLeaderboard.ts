import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://foqevlqvriyafwskdqop.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_WA4FtJgZFA1c-3JsrFsh4Q__xXIZyNW';

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
  DEFAULT_SUPABASE_URL;
const supabaseKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  DEFAULT_SUPABASE_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

export interface GlobalLeaderboardEntry {
  player_name: string;
  score: number;
}

const MAX_PLAYER_NAME_LENGTH = 40;

export function sanitizeLeaderboardName(rawName: string): string {
  return rawName.replace(/\s+/g, ' ').trim().slice(0, MAX_PLAYER_NAME_LENGTH);
}

export async function fetchTopLeaderboard(
  limit = 10
): Promise<GlobalLeaderboardEntry[]> {
  const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
  const { data, error } = await supabase
    .from('leaderboard')
    .select('player_name, score')
    .order('score', { ascending: false })
    .limit(safeLimit);

  if (error) {
    throw new Error(error.message || 'Failed to load leaderboard');
  }

  return (data ?? []).map((row) => ({
    player_name:
      typeof row.player_name === 'string' && row.player_name.trim()
        ? row.player_name.trim().slice(0, MAX_PLAYER_NAME_LENGTH)
        : 'অজানা মামা',
    score:
      typeof row.score === 'number' && Number.isFinite(row.score)
        ? Math.max(0, Math.round(row.score))
        : Number(row.score) || 0,
  }));
}

export async function submitLeaderboardScore(
  rawName: string,
  rawScore: number
): Promise<GlobalLeaderboardEntry> {
  const cleanName = sanitizeLeaderboardName(rawName);
  if (!cleanName) {
    throw new Error('দয়া করে আপনার নাম লিখুন!');
  }

  const safeScore = Number.isFinite(rawScore)
    ? Math.max(0, Math.round(rawScore))
    : 0;

  const { error } = await supabase
    .from('leaderboard')
    .insert([{ player_name: cleanName, score: safeScore }]);

  if (error) {
    throw new Error(error.message || 'স্কোর সেভ করা যায়নি');
  }

  return {
    player_name: cleanName,
    score: safeScore,
  };
}
