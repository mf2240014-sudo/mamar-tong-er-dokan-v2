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

export interface SubmitScoreResult extends GlobalLeaderboardEntry {
  status: 'inserted' | 'updated' | 'kept_higher';
  previousBest?: number;
}

const MAX_PLAYER_NAME_LENGTH = 40;

export function sanitizeLeaderboardName(rawName: string): string {
  return rawName.replace(/\s+/g, ' ').trim().slice(0, MAX_PLAYER_NAME_LENGTH);
}

export async function fetchTopLeaderboard(
  limit = 10
): Promise<GlobalLeaderboardEntry[]> {
  const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
  const fetchCount = Math.max(40, safeLimit * 4);
  const { data, error } = await supabase
    .from('leaderboard')
    .select('player_name, score')
    .order('score', { ascending: false })
    .limit(fetchCount);

  if (error) {
    throw new Error(error.message || 'Failed to load leaderboard');
  }

  // Keep highest score per unique player_name (case-insensitive)
  const seen = new Set<string>();
  const deduped: GlobalLeaderboardEntry[] = [];

  for (const row of data ?? []) {
    const clean =
      typeof row.player_name === 'string' && row.player_name.trim()
        ? row.player_name.trim().slice(0, MAX_PLAYER_NAME_LENGTH)
        : 'অজানা মামা';
    const score =
      typeof row.score === 'number' && Number.isFinite(row.score)
        ? Math.max(0, Math.round(row.score))
        : Number(row.score) || 0;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push({ player_name: clean, score });
    if (deduped.length >= safeLimit) break;
  }

  return deduped;
}

export async function submitLeaderboardScore(
  rawName: string,
  rawScore: number
): Promise<SubmitScoreResult> {
  const cleanName = sanitizeLeaderboardName(rawName);
  if (!cleanName) {
    throw new Error('দয়া করে আপনার নাম লিখুন!');
  }

  const safeScore = Number.isFinite(rawScore)
    ? Math.max(0, Math.round(rawScore))
    : 0;

  // Check if player already has a record in leaderboard
  const { data: existingRows, error: selectErr } = await supabase
    .from('leaderboard')
    .select('player_name, score')
    .eq('player_name', cleanName)
    .order('score', { ascending: false })
    .limit(1);

  if (!selectErr && existingRows && existingRows.length > 0) {
    const prevRaw = existingRows[0].score;
    const bestExistingScore =
      typeof prevRaw === 'number' && Number.isFinite(prevRaw)
        ? Math.max(0, Math.round(prevRaw))
        : Number(prevRaw) || 0;

    if (safeScore <= bestExistingScore) {
      return {
        player_name: cleanName,
        score: bestExistingScore,
        status: 'kept_higher',
        previousBest: bestExistingScore,
      };
    }

    // Attempt in-place update when player beats their previous score
    const { data: updatedRows, error: updateErr } = await supabase
      .from('leaderboard')
      .update({ score: safeScore })
      .eq('player_name', cleanName)
      .select('player_name, score');

    if (!updateErr && updatedRows && updatedRows.length > 0) {
      return {
        player_name: cleanName,
        score: safeScore,
        status: 'updated',
        previousBest: bestExistingScore,
      };
    }
    // If RLS blocks UPDATE on anon key, fall through to INSERT so new high score is recorded
  }

  const { error: insertErr } = await supabase
    .from('leaderboard')
    .insert([{ player_name: cleanName, score: safeScore }]);

  if (insertErr) {
    throw new Error(insertErr.message || 'স্কোর সেভ করা যায়নি');
  }

  return {
    player_name: cleanName,
    score: safeScore,
    status: existingRows && existingRows.length > 0 ? 'updated' : 'inserted',
  };
}
