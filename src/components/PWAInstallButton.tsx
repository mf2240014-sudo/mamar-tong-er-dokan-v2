import React, { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guideText, setGuideText] = useState<string | null>(null);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') {
        setGuideText(null);
      }
      return;
    }

    if (isIOS) {
      setGuideText((prev) =>
        prev
          ? null
          : 'iPhone Safari: নিচের Share (📤) বাটনে ট্যাপ করে "Add to Home Screen" চাপুন!'
      );
      return;
    }

    setGuideText((prev) =>
      prev
        ? null
        : 'ব্রাউজারের মেনু / অ্যাড্রেস বার থেকে "Install App" চাপুন (iPhone Safari-তে: Share -> Add to Home Screen)।'
    );
  };

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={handleInstallClick}
        className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1F1915] border-[2.5px] border-[#1A0F0A] shadow-[0_3px_0_#1A0F0A] active:translate-y-0.5 active:shadow-none font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
      >
        <span>📲 অ্যাপ ইনস্টল করুন</span>
      </button>

      {guideText && (
        <p className="text-xs font-semibold text-amber-950 bg-amber-100 border border-amber-300 rounded-xl px-3 py-2 text-center leading-snug">
          {guideText}
        </p>
      )}
    </div>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="absolute top-14 left-3 z-40 flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white shadow-lg border border-amber-300/60 pointer-events-none">
      <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
      <span>অফলাইন মোড · Offline Ready</span>
    </div>
  );
};
