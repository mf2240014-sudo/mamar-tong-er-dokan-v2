import React, { useEffect, useState } from 'react';

interface LaunchSplashProps {
  onEnterLobby: () => void;
}

const LOADING_TIPS_BN = [
  'দুধ চা গরম হচ্ছে...',
  'সিঙ্গারা ভাজা হচ্ছে...',
  'ভয়েস প্যাক লোড হচ্ছে...',
  'টং দোকানের কেটলি বসানো হচ্ছে...',
  'চাঁদাবাজ ঠেকানোর প্রস্তুতি চলছে...',
];

const LOAD_DURATION_MS = 2200;

export const LaunchSplash: React.FC<LaunchSplashProps> = ({ onEnterLobby }) => {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(100);
      setReady(true);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / LOAD_DURATION_MS);
      // Smooth ease-out progression for crisp gaming load feel
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        setReady(true);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const tipIndex = Math.min(
    LOADING_TIPS_BN.length - 1,
    Math.floor((progress / 100) * LOADING_TIPS_BN.length)
  );
  const activeTip = ready ? 'সব কিছু রেডি মামা! দোকানে ঢোকার জন্য চাপো!' : LOADING_TIPS_BN[tipIndex];

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-between bg-[#1c1917] text-[#FFFDF7] overflow-hidden select-none">
      {/* Full-Screen Portrait Home/Splash Artwork Background */}
      <img
        src="/home-bg.png?v=2"
        alt="চা-ওয়ালা মামা আর্টওয়ার্ক"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        onError={(e) => {
          const img = e.currentTarget;
          if (!img.dataset.fallbackStep) {
            img.dataset.fallbackStep = '1';
            img.src = '/splash-portrait.png.jfif';
          } else if (img.dataset.fallbackStep === '1') {
            img.dataset.fallbackStep = '2';
            img.src = '/download (1).jfif';
          } else {
            img.style.display = 'none';
          }
        }}
      />

      {/* Cinematic Dark Vignette + Subtle Amber Rim Atmosphere */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(28, 25, 23, 0.25) 0%, rgba(12, 10, 9, 0.78) 65%, rgba(0, 0, 0, 0.94) 100%)',
        }}
      />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/75 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/95 via-black/70 to-transparent pointer-events-none" />

      {/* Top Subtle Kicker */}
      <div className="relative z-10 pt-8 px-4 text-center">
        <p className="text-xs sm:text-sm font-semibold tracking-wide text-amber-300/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
          ঢাকার রাস্তার এন্ডলেস সারভাইভাল কমেডি গেম
        </p>
      </div>

      {/* Center Hero Glowing Neon Title */}
      <div className="relative z-10 flex flex-col items-center text-center px-5">
        <h1
          className="font-display text-5xl sm:text-6xl font-extrabold text-[#FFFDF7] tracking-tight leading-tight drop-shadow-[0_6px_14px_rgba(0,0,0,0.95)]"
          style={{
            WebkitTextStroke: '1.5px #1A0F0A',
            textShadow:
              '0 0 22px rgba(251, 191, 36, 0.95), 0 0 46px rgba(217, 119, 6, 0.75), 0 5px 12px rgba(0, 0, 0, 0.98)',
          }}
        >
          চা-ওয়ালা মামা
        </h1>
        <div className="mt-3 h-1.5 w-44 rounded-full bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_16px_rgba(251,191,36,0.9)]" />
      </div>

      {/* Bottom-Center Animated Gaming Loading Bar -> TAP TO START Button */}
      <div className="relative z-10 w-full px-5 pb-[max(2rem,env(safe-area-inset-bottom))] flex flex-col items-center gap-3">
        {!ready ? (
          <div className="w-full space-y-2.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-amber-100/95 px-1">
              <span className="truncate pr-3 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                {activeTip}
              </span>
              <span className="font-mono tabular-nums font-bold text-amber-400 shrink-0 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                {progress}%
              </span>
            </div>

            {/* Slanted Free Fire-Style Progress Track */}
            <div className="relative h-4 w-full bg-stone-900/90 border-2 border-amber-500/70 rounded-md overflow-hidden shadow-[0_0_20px_rgba(217,119,6,0.35)]">
              <div
                className="h-full w-full origin-left bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 shadow-[0_0_14px_rgba(251,191,36,0.9)]"
                style={{
                  transform: `scaleX(${progress / 100})`,
                  transition: 'transform 80ms linear',
                }}
              />
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onEnterLobby}
            className="w-full py-4 px-5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:from-amber-400 hover:via-orange-400 hover:to-amber-400 text-[#1A0F0A] border-[3px] border-[#FFFDF7] font-bold text-base sm:text-lg tracking-wide shadow-[0_0_28px_rgba(245,158,11,0.85),0_6px_0_#1A0F0A] active:translate-y-1 active:shadow-[0_0_16px_rgba(245,158,11,0.7),0_2px_0_#1A0F0A] animate-pulse motion-reduce:animate-none transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
          >
            🔥 দোকানে প্রবেশ করুন (TAP TO START)
          </button>
        )}
      </div>
    </div>
  );
};
