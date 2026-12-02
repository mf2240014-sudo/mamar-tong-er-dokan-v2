import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Loader2, RefreshCw, RotateCcw, Save, Share2, Trophy } from 'lucide-react';
import {
  fetchTopLeaderboard,
  GlobalLeaderboardEntry,
  sanitizeLeaderboardName,
  submitLeaderboardScore,
} from '../utils/supabaseLeaderboard';

export interface GameOverNewspaperStats {
  playerName: string;
  totalTaka: number;
  respectPoints: number;
  rankTitle: string;
  bestCombo: number;
  servedCount: number;
  encountersFaced: number;
  slappedChadabaz: boolean;
  paidChadabaz: boolean;
  caughtDisguisedKid: boolean;
  reviewedByGoodBlogger?: boolean;
  lessons: string[];
}

interface NewspaperEditionCopy {
  kicker: string;
  headline: string;
  subheadline: string;
  dispatch: string;
  badgeText: string;
  stampText: string;
}

function buildNewspaperEdition(stats: GameOverNewspaperStats): NewspaperEditionCopy {
  const stall = stats.playerName.trim() || 'মামার টং দোকান';

  if (stats.respectPoints >= 400 && stats.slappedChadabaz) {
    return {
      kicker: 'মহাব্রেকিং নিউজ · ঢাকা গলি',
      headline: `এক থাপ্পড়ে চাঁদাবাজ কাইত! '${stall}'-এর মামা এখন গলির কিংবদন্তি!`,
      subheadline: `${stats.servedCount} জন খদ্দেরকে সেবা দিয়া ৳${stats.totalTaka} কামাই ও ⭐${stats.respectPoints} সম্মান অর্জন!`,
      dispatch: `নিজস্ব প্রতিবেদক: গলির মোড়ে '${stall}'-এ মাস্তানি করতে আইসা উল্টা ঠাস কইরা থাপ্পড় খাইয়া ৯৯৯ পুলিশের হাতে ধরা পড়ছে চাঁদাবাজ! ঝুম বৃষ্টি আর চাপেও দারুণ খেলা দেখাইয়া '${stats.rankTitle}' উপাধি পাইছেন মামা।`,
      badgeText: stats.rankTitle,
      stampText: 'সুপার ভাইরাল',
    };
  }

  if (stats.reviewedByGoodBlogger && stats.totalTaka >= 200) {
    return {
      kicker: 'ভাইরাল ফুড রিভিউ · ঢাকা গলি',
      headline: `আসল ফুড ব্লগারের রিভিউতে '${stall}'-এর মালাই চা এখন টক অব দ্য টাউন!`,
      subheadline: `ফ্রি-খোর ইউটিউবারকে ভাগাইয়া আর খাঁটি সেবা দিয়া ৳${stats.totalTaka} কামাই ও ⭐${stats.respectPoints} সম্মান!`,
      dispatch: `নিজস্ব প্রতিবেদক: '${stall}'-এ পকেট থেইকা বিল দিয়া মালাই চা ও সিঙ্গারার ১০-এ ১০ রিভিউ দিছেন জনপ্রিয় ফুড ব্লগার! অন্যদিকে ভাব নেওয়া ফাও ইউটিউবারকে কড়া ধমক দিয়া গলিছাড়া করছেন মামা।`,
      badgeText: stats.rankTitle,
      stampText: 'ভাইরাল হিট',
    };
  }

  if (stats.caughtDisguisedKid) {
    return {
      kicker: 'গলির গোয়েন্দা খবর · বিশেষ প্রতিবেদন',
      headline: `ভার্সিটির ভাব ধরা কিশোরকে হাতেনাতে ধরলো '${stall}'-এর মামা!`,
      subheadline: `আইডি কার্ড চেক কইরা ক্লাস নাইনের পিচ্চির চালাকি ফাঁস; ঝুলিতে মোট ৳${stats.totalTaka}!`,
      dispatch: `নিজস্ব প্রতিবেদক: ক্যাপ পইরা ভার্সিটি ছাত্র সেজে সিগারেট নিতে আইসা মামার জেরায় ধরা খাইছে ছদ্মবেশী কিশোর! ৩টা চায়ের কাপ ভাইঙ্গা যাওয়ার আগে দুর্দান্ত লড়াই দেখাইছেন '${stall}'।`,
      badgeText: 'বাজপাখি নজর!',
      stampText: 'চরম সতর্ক',
    };
  }

  if (stats.paidChadabaz && stats.totalTaka < 200) {
    return {
      kicker: 'গলির গুঞ্জন · ব্রেকিং',
      headline: `চাঁদাবাজকে ৫০০ টেকা দিয়া গলিতে চরম ট্রলের শিকার '${stall}'!`,
      subheadline: 'এলাকাবাসীর পরামর্শ: পরের বার ভয় না পাইয়া ঠাস কইরা থাপ্পড় দিয়া নয় নয় নয়-এ কল দেও মামা!',
      dispatch: `নিজস্ব প্রতিবেদক: মাস্তান কালা জাহাঙ্গীরের ধমকে ঘাবড়াইয়া পকেট খালি করছেন '${stall}'। ৩টা চায়ের কাপ শেষ হওয়ায় আজকের মতো দোকান বন্ধ, তবে কাল আবার নতুন উদ্যমে ফিরবে মামা!`,
      badgeText: 'সাবধান হও মামা!',
      stampText: 'সতর্কবার্তা',
    };
  }

  if (stats.totalTaka >= 250) {
    return {
      kicker: 'সেরা চা ওস্তাদ · ঢাকা',
      headline: `গলির আসর জমাইয়া ৳${stats.totalTaka} কামাই করলো '${stall}'!`,
      subheadline: `সেরা কম্বো ${stats.bestCombo}x · বর্তমান পদবি: ${stats.rankTitle}!`,
      dispatch: `নিজস্ব প্রতিবেদক: ঝড়-বৃষ্টি আর ফাতরা পোলাপাইনের উৎপাত সামলাইয়া টানা ${stats.servedCount} বার সঠিক সিদ্ধান্ত নিছেন '${stall}'। চায়ের কাপে কাপে এখন মামারই জয়গান!`,
      badgeText: stats.rankTitle,
      stampText: 'সেরা পারফরম্যান্স',
    };
  }

  return {
    kicker: 'রাস্তার হালচাল · গলি সংস্করণ',
    headline: `৩ কাপ চা ভাইঙ্গা আজকের শিফট শেষ করলো '${stall}'!`,
    subheadline: `মোট আয় ৳${stats.totalTaka} · সম্মান ⭐${stats.respectPoints} — পরের বার আরও দ্রুত সিদ্ধান্ত নেও!`,
    dispatch: `নিজস্ব প্রতিবেদক: গলির মোড়ে খদ্দেরের ভিড় আর টাইমারের চাপে ব্যস্ত সময় পার করছেন '${stall}'। পরের খেলায় সব বাটন মন দিয়া পইড়া রেকর্ড ভাঙার চ্যালেঞ্জ!`,
    badgeText: stats.rankTitle,
    stampText: 'গলির খবর',
  };
}

interface TongNewspaperCardProps {
  stats: GameOverNewspaperStats;
  onRestart: () => void;
  onSaveAndViewScores: () => void;
  onScoreSubmitted?: (savedName: string) => void;
}

export const TongNewspaperCard: React.FC<TongNewspaperCardProps> = ({
  stats,
  onRestart,
  onSaveAndViewScores,
  onScoreSubmitted,
}) => {
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'copied' | 'shared'>('idle');
  const [nameInput, setNameInput] = useState<string>(() => {
    const trimmed = stats.playerName.trim();
    return trimmed && trimmed !== 'মামা' ? trimmed : '';
  });
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [submittedEntry, setSubmittedEntry] = useState<GlobalLeaderboardEntry | null>(null);

  const [leaderboard, setLeaderboard] = useState<GlobalLeaderboardEntry[]>([]);
  const [loadingBoard, setLoadingBoard] = useState<boolean>(true);
  const [boardError, setBoardError] = useState<string | null>(null);

  const edition = useMemo(() => buildNewspaperEdition(stats), [stats]);
  const currentScore = Math.max(0, Math.round(stats.totalTaka));

  const loadLeaderboard = useCallback(async () => {
    setLoadingBoard(true);
    setBoardError(null);
    try {
      const topTen = await fetchTopLeaderboard(10);
      setLeaderboard(topTen);
    } catch {
      setBoardError('লিডারবোর্ড লোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setLoadingBoard(false);
    }
  }, []);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  const handleSaveGlobalScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saveState === 'saving' || saveState === 'saved') return;

    const cleanName = sanitizeLeaderboardName(nameInput);
    if (!cleanName) {
      setSaveError('দয়া করে আপনার নাম লিখুন!');
      return;
    }

    setSaveError(null);
    setSaveState('saving');
    try {
      const saved = await submitLeaderboardScore(cleanName, currentScore);
      setSubmittedEntry(saved);
      setSaveState('saved');
      onScoreSubmitted?.(saved.player_name);
      await loadLeaderboard();
    } catch (err) {
      setSaveState('idle');
      setSaveError(
        err instanceof Error && err.message
          ? err.message
          : 'স্কোর সেভ করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।'
      );
    }
  };

  const handleShare = async () => {
    const shareText = `📰 দৈনিক টং সংবাদ (Daily Tong News)\n🔥 "${edition.headline}"\n🏪 দোকান: ${
      stats.playerName.trim() || 'মামার টং দোকান'
    }\n💰 মোট ক্যাশ: ৳${stats.totalTaka} · ⭐ সম্মান: ${stats.respectPoints} (${
      stats.rankTitle
    })\n🔥 সেরা কম্বো: ${stats.bestCombo}x · সঠিক সিদ্ধান্ত: ${stats.servedCount}\nখেলে দেখো মামার টং এর দোকান!`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'দৈনিক টং সংবাদ — মামার টং এর দোকান',
          text: shareText,
          url: window.location.href,
        });
        setShareFeedback('shared');
        window.setTimeout(() => setShareFeedback('idle'), 2800);
        return;
      } catch {
        // Fall back to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setShareFeedback('copied');
      window.setTimeout(() => setShareFeedback('idle'), 2800);
    } catch {
      setShareFeedback('copied');
      window.setTimeout(() => setShareFeedback('idle'), 2800);
    }
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-3 bg-black/75 backdrop-blur-xs">
      <div className="w-full bg-[#F7F0DC] text-[#1A1715] border-[3px] border-[#1A0F0A] rounded-2xl shadow-[0_12px_0_#1A0F0A] overflow-hidden max-h-[94dvh] flex flex-col">
        {/* Classic Newspaper Double Masthead */}
        <div className="bg-[#1A1715] text-[#F7F0DC] px-4 py-2.5 text-center border-b-4 border-double border-[#F7F0DC]/70 shrink-0">
          <div className="flex items-center justify-between text-[11px] font-mono text-amber-300/90 mb-0.5">
            <span>গেম ওভার · 💔💔💔</span>
            <span>ঢাকা গলি সংস্করণ</span>
            <span>মূল্য: ১ কাপ রং চা</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#FFFDF7]">
            দৈনিক টং সংবাদ
          </h2>
          <p className="text-[11px] tracking-[0.18em] uppercase text-amber-200/85 font-semibold">
            Daily Tong News · গলির এক নম্বর পাতা
          </p>
        </div>

        {/* Scrollable Newspaper Front Page Body */}
        <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto">
          {/* Kicker + Breaking Stamp */}
          <div className="flex items-center justify-between gap-2 border-b border-[#1A1715]/25 pb-1.5 text-xs font-bold">
            <span className="text-red-700">{edition.kicker}</span>
            <span className="text-[#1A1715]/75 font-mono">
              {edition.stampText}
            </span>
          </div>

          {/* Main Viral Newspaper Headline */}
          <div className="space-y-1.5">
            <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug text-[#B91C1C]">
              {edition.headline}
            </h3>
            <p className="text-xs sm:text-sm font-bold text-[#1A1715]/90 leading-snug">
              {edition.subheadline}
            </p>
          </div>

          {/* Mama's Game Over Voice Line (Matches game_over_mama MP3 word-for-word) */}
          <div className="bg-[#EFE4C6] border-2 border-[#1A1715] rounded-lg px-3 py-2 text-xs font-bold text-[#7F1D1D] leading-snug">
            মামা: &ldquo;উফফ! আজকা অনেকগুলা ভুল সিদ্ধান্ত নিয়া ফালাইছি—দোকানটা আইজের মতো বন্ধ করন লাগবো!&rdquo;
          </div>

          {/* News Photo/Caricature Box + Dispatch */}
          <div className="grid grid-cols-1 sm:grid-cols-[130px_1fr] gap-3 items-stretch border-y border-[#1A1715]/25 py-3">
            <div className="bg-[#EFE4C6] border-2 border-[#1A1715] p-2.5 flex flex-col items-center justify-center text-center gap-1">
              <span className="text-3xl leading-none" aria-hidden="true">
                {stats.slappedChadabaz ? '🖐️💥' : stats.paidChadabaz ? '💸😵' : '☕👑'}
              </span>
              <span className="text-[11px] font-bold text-[#1A1715] leading-tight">
                {edition.badgeText}
              </span>
              <span className="text-[10px] font-mono text-[#1A1715]/70 tabular-nums">
                {stats.servedCount} বার সঠিক
              </span>
            </div>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#1A1715]/85">
              {edition.dispatch}
            </p>
          </div>

          {/* Tabular Score Strip */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="py-2 px-2 bg-[#EFE4C6] border border-[#1A1715]/40 rounded-lg">
              <p className="text-[11px] font-bold text-[#1A1715]/70">মোট আয় (Score)</p>
              <p className="font-mono tabular-nums font-bold text-base sm:text-lg text-emerald-800">
                ৳ {currentScore}
              </p>
            </div>
            <div className="py-2 px-2 bg-[#EFE4C6] border border-[#1A1715]/40 rounded-lg">
              <p className="text-[11px] font-bold text-[#1A1715]/70">সম্মান (⭐)</p>
              <p className="font-mono tabular-nums font-bold text-base sm:text-lg text-amber-900">
                ⭐ {stats.respectPoints}
              </p>
            </div>
            <div className="py-2 px-2 bg-[#EFE4C6] border border-[#1A1715]/40 rounded-lg">
              <p className="text-[11px] font-bold text-[#1A1715]/70">সেরা কম্বো</p>
              <p className="font-mono tabular-nums font-bold text-base sm:text-lg text-red-800">
                🔥 {stats.bestCombo}x
              </p>
            </div>
          </div>

          {/* Global Score Submission Box (Supabase leaderboard) */}
          <form
            onSubmit={handleSaveGlobalScore}
            className="bg-[#FFF9EB] border-2 border-[#1A0F0A] rounded-xl p-3 space-y-2 shadow-[0_3px_0_#1A0F0A]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1A1715]">
                গ্লোবাল স্কোরবোর্ডে নাম লেখান
              </span>
              <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-md tabular-nums">
                বর্তমান স্কোর: ৳ {currentScore}
              </span>
            </div>

            <div className="flex items-stretch gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (saveError) setSaveError(null);
                }}
                placeholder="আপনার নাম লিখুন..."
                maxLength={40}
                disabled={saveState === 'saving' || saveState === 'saved'}
                aria-label="আপনার নাম লিখুন"
                className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white border-2 border-[#1A0F0A] text-sm font-semibold text-[#1A1715] placeholder:text-[#1A1715]/45 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-stone-200 disabled:text-stone-600"
              />
              <button
                type="submit"
                disabled={saveState === 'saving' || saveState === 'saved'}
                className={`px-3.5 py-2 rounded-lg border-2 border-[#1A0F0A] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all shrink-0 ${
                  saveState === 'saved'
                    ? 'bg-emerald-600 text-white cursor-default'
                    : saveState === 'saving'
                    ? 'bg-amber-300 text-[#1A1715] cursor-wait'
                    : 'bg-amber-400 hover:bg-amber-300 text-[#1A0F0A] shadow-[0_2px_0_#1A0F0A] active:translate-y-0.5 active:shadow-none cursor-pointer'
                }`}
              >
                {saveState === 'saving' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : saveState === 'saved' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Score</span>
                  </>
                )}
              </button>
            </div>

            {saveError && (
              <p className="text-[11px] font-bold text-red-700" role="alert">
                {saveError}
              </p>
            )}
            {saveState === 'saved' && (
              <p className="text-[11px] font-bold text-emerald-800">
                ✓ আপনার স্কোর গ্লোবাল লিডারবোর্ডে সেভ হয়েছে!
              </p>
            )}
          </form>

          {/* Direct Global Top 10 High Scorers List */}
          <div className="bg-[#EFE4C6] border-2 border-[#1A0F0A] rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 border-b border-[#1A1715]/20 pb-1.5">
              <h4 className="text-xs sm:text-sm font-bold text-[#1A1715] flex items-center gap-1.5">
                <span>🏆 গ্লোবাল সেরা ১০ খেলোয়াড় (Top 10 High Scorers)</span>
              </h4>
              <button
                type="button"
                onClick={() => void loadLeaderboard()}
                disabled={loadingBoard}
                className="p-1 rounded-md hover:bg-[#1A1715]/10 text-[#1A1715]/75 transition-colors cursor-pointer disabled:opacity-50"
                aria-label="Refresh global leaderboard"
                title="Refresh"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingBoard ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {loadingBoard ? (
              <div className="py-4 flex items-center justify-center gap-2 text-xs font-semibold text-[#1A1715]/75">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>গ্লোবাল স্কোর লোড হচ্ছে...</span>
              </div>
            ) : boardError ? (
              <div className="py-3 text-center space-y-1.5">
                <p className="text-xs font-semibold text-red-800">{boardError}</p>
                <button
                  type="button"
                  onClick={() => void loadLeaderboard()}
                  className="text-xs font-bold underline text-[#1A1715] cursor-pointer"
                >
                  আবার চেষ্টা করুন
                </button>
              </div>
            ) : leaderboard.length === 0 ? (
              <p className="py-3 text-center text-xs font-semibold text-[#1A1715]/75">
                এখনো কোনো গ্লোবাল স্কোর নেই—আপনিই প্রথম স্কোর সেভ করুন!
              </p>
            ) : (
              <ol className="space-y-1">
                {leaderboard.map((entry, idx) => {
                  const isMine =
                    submittedEntry !== null &&
                    entry.player_name === submittedEntry.player_name &&
                    entry.score === submittedEntry.score;
                  const rankBadge =
                    idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`;
                  return (
                    <li
                      key={`${entry.player_name}-${entry.score}-${idx}`}
                      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs border ${
                        isMine
                          ? 'bg-emerald-100 border-emerald-600 font-bold text-emerald-950'
                          : 'bg-[#FFFDF7]/85 border-[#1A1715]/15 text-[#1A1715]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 text-center font-mono font-bold shrink-0">
                          {rankBadge}
                        </span>
                        <span className="truncate font-semibold">{entry.player_name}</span>
                      </div>
                      <span className="font-mono tabular-nums font-bold text-emerald-800 shrink-0">
                        ৳ {entry.score.toLocaleString()}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {/* Compact Lessons Box */}
          <div className="border-t border-[#1A1715]/20 pt-2.5 space-y-1">
            <p className="text-xs font-bold text-[#1A1715]">আজকের শিক্ষা (Tong Wisdom):</p>
            <ul className="space-y-1 text-xs text-[#1A1715]/85 leading-snug">
              {stats.lessons.slice(0, 3).map((lesson, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-emerald-800 font-bold">✓</span>
                  <span>{lesson}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Share Newspaper Button */}
          <button
            type="button"
            onClick={handleShare}
            className="w-full py-2.5 px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white border-2 border-[#1A0F0A] shadow-[0_3px_0_#1A0F0A] active:translate-y-0.5 active:shadow-none font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {shareFeedback !== 'idle' ? (
              <>
                <Check className="w-4 h-4" />
                <span>
                  {shareFeedback === 'shared'
                    ? 'সংবাদ শেয়ার হয়েছে!'
                    : 'সংবাদটি কপি হইছে! এখন ফেসবুক/মেসেঞ্জারে শেয়ার করো!'}
                </span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>শেয়ার করো (Share)</span>
              </>
            )}
          </button>

          {/* Primary Play Again + View High Scores */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onRestart}
              className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white border-[2.5px] border-[#1A0F0A] shadow-[0_4px_0_#1A0F0A] active:translate-y-0.5 active:shadow-none font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>আবার খেলো</span>
            </button>
            <button
              type="button"
              onClick={onSaveAndViewScores}
              className="py-3 px-4 rounded-xl bg-[#EFE4C6] hover:bg-[#E5D6AF] border-[2.5px] border-[#1A0F0A] shadow-[0_4px_0_#1A0F0A] active:translate-y-0.5 active:shadow-none text-[#1A1715] font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-700" />
              <span>Top Scorers</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

