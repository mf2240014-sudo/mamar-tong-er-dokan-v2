import React, { useEffect, useRef, useState } from 'react';
import { Check, Pencil } from 'lucide-react';
import { getLobbyLevelInfo } from '../utils/storage';

interface LobbyProfileBannerProps {
  playerName: string;
  onChangeName: (nextName: string) => void;
  careerTotalCash: number;
  bestScore: number;
}

export const LobbyProfileBanner: React.FC<LobbyProfileBannerProps> = ({
  playerName,
  onChangeName,
  careerTotalCash,
  bestScore,
}) => {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(playerName);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraftName(playerName);
  }, [playerName]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const commitName = () => {
    const cleaned = draftName.trim() || 'মামা';
    onChangeName(cleaned);
    setDraftName(cleaned);
    setEditing(false);
  };

  const levelInfo = getLobbyLevelInfo(careerTotalCash);

  return (
    <section
      aria-label="খেলোয়াড়ের প্রোফাইল"
      className="w-full max-w-[340px] bg-stone-950/90 backdrop-blur-md border-2 border-amber-500/80 rounded-xl p-2.5 sm:p-3 text-[#FFFDF7] shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
    >
      <div className="flex items-center gap-3">
        {/* Cartoon Mama Avatar Frame */}
        <div className="relative shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-gradient-to-br from-amber-500 to-orange-700 p-[2px] shadow-[0_0_12px_rgba(245,158,11,0.4)]">
          <div className="w-full h-full rounded-[6px] bg-amber-950 flex items-center justify-center overflow-hidden">
            <svg
              viewBox="0 0 64 64"
              className="w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="mamaBg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FDE68A" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
              </defs>
              <rect width="64" height="64" fill="url(#mamaBg)" />
              {/* Shirt / Panjabi */}
              <path
                d="M10 64 C12 48, 22 44, 32 44 C42 44, 52 48, 54 64 Z"
                fill="#0F766E"
                stroke="#1A0F0A"
                strokeWidth="2"
              />
              {/* Red & White Gamcha on Shoulder */}
              <path
                d="M15 49 L25 45 L28 64 L16 64 Z"
                fill="#DC2626"
                stroke="#1A0F0A"
                strokeWidth="1.5"
              />
              <path d="M18 48 L20 64 M22 46 L24 64" stroke="#FFFDF7" strokeWidth="1.5" />
              {/* Head */}
              <circle
                cx="32"
                cy="27"
                r="14.5"
                fill="#E09B6B"
                stroke="#1A0F0A"
                strokeWidth="2.2"
              />
              {/* Hair & Sideburns */}
              <path
                d="M17.5 25 C17.5 14, 24 10, 32 10 C40 10, 46.5 14, 46.5 25 C44 19, 39 17, 32 17 C25 17, 20 19, 17.5 25 Z"
                fill="#1E1B29"
              />
              {/* Cheerful Eyes */}
              <circle cx="26.5" cy="26" r="2.2" fill="#1A0F0A" />
              <circle cx="37.5" cy="26" r="2.2" fill="#1A0F0A" />
              <circle cx="27.2" cy="25.3" r="0.7" fill="#FFFFFF" />
              <circle cx="38.2" cy="25.3" r="0.7" fill="#FFFFFF" />
              {/* Classic Mustache */}
              <path
                d="M23 32 Q27.5 29 32 31.5 Q36.5 29 41 32 Q36.5 34.5 32 33 Q27.5 34.5 23 32 Z"
                fill="#1E1B29"
              />
              {/* Big Smile */}
              <path
                d="M27 35.5 Q32 39.5 37 35.5"
                fill="none"
                stroke="#7F1D1D"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Little Matir Tea Cup in Corner */}
              <path
                d="M46 47 L56 47 L54 57 L48 57 Z"
                fill="#B45309"
                stroke="#1A0F0A"
                strokeWidth="1.5"
              />
              <ellipse cx="51" cy="47" rx="5" ry="1.6" fill="#FEF3C7" stroke="#1A0F0A" strokeWidth="1" />
            </svg>
          </div>
          <span className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded bg-amber-400 text-[#1A0F0A] font-mono tabular-nums font-bold text-[10px] border border-[#1A0F0A] leading-none">
            LV.{levelInfo.level}
          </span>
        </div>

        {/* Name + Level + XP Bar */}
        <div className="flex-1 min-w-0">
          {editing ? (
            <div className="flex items-center gap-1">
              <input
                ref={inputRef}
                type="text"
                maxLength={18}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitName();
                  if (e.key === 'Escape') {
                    setDraftName(playerName);
                    setEditing(false);
                  }
                }}
                onBlur={commitName}
                aria-label="খেলোয়াড়ের নাম লিখুন"
                className="w-full min-w-0 px-2 py-1 rounded bg-stone-900 border border-amber-400 text-sm font-bold text-[#FFFDF7] focus:outline-none"
              />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={commitName}
                aria-label="নাম সেভ করুন"
                className="p-1.5 rounded bg-emerald-500 text-white hover:bg-emerald-400 shrink-0 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              title="নাম পরিবর্তন করতে ক্লিক করুন"
              className="group flex items-center gap-1.5 max-w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
            >
              <span className="font-bold text-sm sm:text-base text-[#FFFDF7] truncate">
                {playerName}
              </span>
              <Pencil className="w-3.5 h-3.5 text-amber-400/80 group-hover:text-amber-300 shrink-0" />
            </button>
          )}

          {/* Level Title */}
          <p className="text-[11px] sm:text-xs font-bold text-amber-300 truncate mt-0.5">
            {levelInfo.badgeLabel}
          </p>

          {/* XP Progress Bar */}
          <div className="mt-1.5 flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-stone-800 border border-stone-700 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${Math.max(0.04, levelInfo.progressPct / 100)})` }}
              />
            </div>
            <span className="font-mono tabular-nums text-[10px] font-bold text-amber-200/85 shrink-0">
              {levelInfo.isMaxLevel
                ? 'MAX'
                : `${Math.round(levelInfo.progressPct)}%`}
            </span>
          </div>
        </div>
      </div>

      {/* Career Stats Row: Total Cash Earned + Best Score */}
      <div className="mt-2.5 pt-2 border-t border-amber-500/25 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1 min-w-0">
          <span className="text-stone-400 font-medium shrink-0">মোট আয়:</span>
          <span className="font-mono tabular-nums font-bold text-emerald-400 truncate">
            ৳{careerTotalCash.toLocaleString()}
          </span>
        </div>
        <span className="text-stone-600" aria-hidden="true">
          ·
        </span>
        <div className="flex items-center gap-1 min-w-0">
          <span className="text-stone-400 font-medium shrink-0">সেরা স্কোর:</span>
          <span className="font-mono tabular-nums font-bold text-amber-300 truncate">
            ৳{bestScore.toLocaleString()}
          </span>
        </div>
      </div>
    </section>
  );
};
