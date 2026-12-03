import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Trophy,
  Trash2,
  BookOpen,
  ShieldCheck,
  Info,
  Volume2,
  Upload,
  Play,
  Mic,
  Square,
  Globe,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { HighScoreEntry } from '../types/game';
import {
  CustomAudioSlotId,
  CustomAudioSlotMeta,
  soundEngine,
} from '../utils/sound';
import {
  fetchTopLeaderboard,
  GlobalLeaderboardEntry,
} from '../utils/supabaseLeaderboard';

interface HighScoresModalProps {
  open: boolean;
  onClose: () => void;
  scores: HighScoreEntry[];
  onClear: () => void;
}

export const HighScoresModal: React.FC<HighScoresModalProps> = ({
  open,
  onClose,
  scores,
  onClear,
}) => {
  const [activeTab, setActiveTab] = useState<'global' | 'local'>('global');
  const [globalScores, setGlobalScores] = useState<GlobalLeaderboardEntry[]>([]);
  const [loadingGlobal, setLoadingGlobal] = useState<boolean>(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const loadGlobalScores = useCallback(async () => {
    setLoadingGlobal(true);
    setGlobalError(null);
    try {
      const data = await fetchTopLeaderboard(10);
      setGlobalScores(data);
    } catch {
      setGlobalError('গ্লোবাল স্কোরবোর্ড লোড করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setLoadingGlobal(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      setActiveTab('global');
      void loadGlobalScores();
    }
  }, [open, loadGlobalScores]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="highscores-title"
    >
      <div className="bg-[#FFFDF7] border-2 border-amber-400 rounded-2xl w-full max-w-[448px] shadow-2xl overflow-hidden text-[#1F1915]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-200 bg-amber-50/70">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-600" aria-hidden="true" />
            <h2 id="highscores-title" className="text-base sm:text-lg font-bold">
              🏆 Top Scorers · সেরা ১০ খেলোয়াড়
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer"
            aria-label="Close high scores"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher: Global Top 10 vs Local History */}
        <div className="px-5 pt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('global')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
              activeTab === 'global'
                ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>গ্লোবাল সেরা ১০</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('local')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
              activeTab === 'local'
                ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>আমার রেকর্ড ({scores.length})</span>
          </button>
        </div>

        <div className="p-5 max-h-[58vh] overflow-y-auto">
          {activeTab === 'global' ? (
            loadingGlobal ? (
              <div className="py-10 flex flex-col items-center justify-center gap-2 text-amber-900/75">
                <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
                <p className="text-sm font-semibold">গ্লোবাল লিডারবোর্ড লোড হচ্ছে...</p>
              </div>
            ) : globalError ? (
              <div className="text-center py-8 space-y-3">
                <p className="text-sm font-semibold text-red-700">{globalError}</p>
                <button
                  type="button"
                  onClick={() => void loadGlobalScores()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>আবার চেষ্টা করুন</span>
                </button>
              </div>
            ) : globalScores.length === 0 ? (
              <div className="text-center py-8 text-amber-900/75">
                <p className="font-semibold text-base">এখনো কোনো গ্লোবাল স্কোর জমা হয়নি!</p>
                <p className="text-sm mt-1">
                  খেলা শেষে আপনার নাম দিয়ে প্রথম স্কোরটি সেভ করুন!
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-amber-200 text-amber-900/75 text-xs">
                      <th className="py-2 pr-3 font-semibold">#</th>
                      <th className="py-2 pr-3 font-semibold">খেলোয়াড়ের নাম</th>
                      <th className="py-2 font-semibold text-right">স্কোর (৳)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100">
                    {globalScores.map((entry, idx) => {
                      const rankDisplay =
                        idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}`;
                      return (
                        <tr
                          key={`${entry.player_name}-${entry.score}-${idx}`}
                          className={idx < 3 ? 'bg-amber-50/60' : 'hover:bg-amber-50/40'}
                        >
                          <td className="py-2.5 pr-3 font-mono tabular-nums font-bold text-amber-700">
                            {rankDisplay}
                          </td>
                          <td className="py-2.5 pr-3 font-semibold text-[#1F1915]">
                            {entry.player_name}
                          </td>
                          <td className="py-2.5 text-right font-mono tabular-nums font-bold text-emerald-700">
                            ৳ {entry.score.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : scores.length === 0 ? (
            <div className="text-center py-8 text-amber-900/70">
              <p className="font-semibold text-base">এখনো কোনো রেকর্ড জমা হয়নি!</p>
              <p className="text-sm mt-1">
                Play a shift at Mamar Tong Dokan to save your first high score!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-amber-200 text-amber-900/75 text-xs">
                    <th className="py-2 pr-3 font-semibold">#</th>
                    <th className="py-2 pr-3 font-semibold">দোকান / নাম</th>
                    <th className="py-2 pr-3 font-semibold text-right">মোট আয় (৳)</th>
                    <th className="py-2 pr-3 font-semibold text-right">সম্মান (⭐)</th>
                    <th className="py-2 font-semibold text-right">কম্বো</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {scores.map((entry, idx) => (
                    <tr key={entry.id} className="hover:bg-amber-50/60">
                      <td className="py-2.5 pr-3 font-mono tabular-nums font-bold text-amber-700">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium">{entry.playerName}</div>
                        {entry.rankTitle && (
                          <div className="text-[11px] text-amber-900/65">{entry.rankTitle}</div>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums font-bold text-emerald-700">
                        ৳ {entry.totalTaka.toLocaleString()}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-amber-800">
                        ⭐ {(entry.respectPoints ?? entry.dayReached * 25).toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-red-700">
                        {entry.bestCombo}x
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-t border-amber-200 bg-amber-50/40">
          {activeTab === 'global' ? (
            <button
              type="button"
              onClick={() => void loadGlobalScores()}
              disabled={loadingGlobal}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 hover:text-amber-700 px-3 py-2 rounded-lg hover:bg-amber-100 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingGlobal ? 'animate-spin' : ''}`} />
              <span>রিফ্রেশ · Refresh</span>
            </button>
          ) : scores.length > 0 ? (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:text-red-800 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              মুছুন · Clear
            </button>
          ) : (
            <span className="text-xs text-amber-900/60">LocalStorage Scoreboard</span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            বন্ধ করুন · Close
          </button>
        </div>
      </div>
    </div>
  );
};

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-title"
    >
      <div className="bg-[#FFFDF7] border-2 border-amber-400 rounded-2xl w-full max-w-[448px] shadow-2xl overflow-hidden text-[#1F1915]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-200 bg-amber-50/70">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-600" aria-hidden="true" />
            <h2 id="rules-title" className="text-lg font-bold">
              খেলার নিয়ম · How to Play
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors"
            aria-label="Close rules"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[65vh] overflow-y-auto space-y-3 text-sm leading-relaxed">
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
            <p className="font-bold text-amber-950">১. মাথার ওপর টাইমার (৬s ➝ ৩s) ও RUSH HOUR! (⚡)</p>
            <p className="text-xs sm:text-sm text-amber-900/80 mt-0.5">
              প্রতিটা কাস্টমারের মাথার ওপর দ্রুত কমে আসা টাইমার থাকবো—স্কোর বাড়লে সময় ৬ সেকেন্ড থেইকা ৩ সেকেন্ডে নামবো! স্কোর ১,০০০ পার হইলেই শুরু হইবো <strong>RUSH HOUR!</strong>—ভিড় ও মিউজিকের গতি বাড়বো!
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-100 border border-zinc-300">
            <p className="font-bold text-zinc-950">২. উপরে-নিচে অদলবদল ও মুখের এক্সপ্রেশন! (😏💵)</p>
            <p className="text-xs sm:text-sm text-zinc-800 mt-0.5">
              প্রতিবার দুইটা অপশন বাটন এলোমেলোভাবে উপরে-নিচে বদলাবো আর মামার আসল সংলাপে লেখা থাকবো। কাস্টমারের মুখের ইমোজি, কথা আর হাতে টাকা আছে কি না দেইখা সঠিক বাটন চাপো!
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="font-bold text-emerald-950">৩. ছদ্মবেশী পালায়ন টুইস্ট! (🛑 পথ আটকাও!)</p>
            <p className="text-xs sm:text-sm text-emerald-900/80 mt-0.5">
              মাঝে মাঝে ভদ্র সেজে আইসা চা-সিঙ্গারা খাইয়া টাকা না দিয়া দৌড় মারতে চাইবো! ২ সেকেন্ডের মধ্যে লাল <strong>&quot;🛑 পথ আটকাও!&quot;</strong> বাটন চাপলে ডাবল বোনাস, মিস করলে ক্যাশ লস!
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200">
            <p className="font-bold text-red-900">৪. চাঁদাবাজ নেতা বনাম নগদ টাকার নেতা! (😡 vs 💵)</p>
            <p className="text-xs sm:text-sm text-red-900/80 mt-0.5">
              হুমকি দেওয়া চাঁদাবাজ নেতাকে কড়া জবাব দাও—তবে সিরিয়াস মুখের নেতা যদি পকেট থেইকা <strong>৳৫০০ নোট</strong> নিয়া চা কিনতে আসে আর ভুল কইরা তাড়াও, তাইলে <strong>-২০০ পয়েন্ট মাইনাস</strong> হইবো!
            </p>
          </div>
        </div>

        <div className="flex justify-end px-5 py-3.5 border-t border-amber-200 bg-amber-50/40">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors"
          >
            বুঝছি মামা! · Got It
          </button>
        </div>
      </div>
    </div>
  );
};

interface LegalInfoModalProps {
  mode: 'about' | 'privacy' | 'terms' | null;
  onClose: () => void;
}

export const LegalInfoModal: React.FC<LegalInfoModalProps> = ({
  mode,
  onClose,
}) => {
  if (!mode) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="bg-[#FFFDF7] border-2 border-amber-400 rounded-2xl w-full max-w-[448px] shadow-2xl overflow-hidden text-[#1F1915]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-200 bg-amber-50/70">
          <div className="flex items-center gap-2.5">
            {mode === 'privacy' ? (
              <ShieldCheck className="w-5 h-5 text-emerald-700" aria-hidden="true" />
            ) : (
              <Info className="w-5 h-5 text-amber-600" aria-hidden="true" />
            )}
            <h2 id="legal-modal-title" className="text-lg font-bold">
              {mode === 'about' && 'আমাদের সম্পর্কে · About'}
              {mode === 'privacy' && 'প্রাইভেসি পলিসি · Privacy Policy'}
              {mode === 'terms' && 'শর্তাবলী · Terms'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[60vh] overflow-y-auto text-sm text-[#1F1915]/85 space-y-3 leading-relaxed">
          {mode === 'about' && (
            <>
              <p className="font-bold">মামার ফুচকা ও চা-সিঙ্গারা স্টল (Mamar Tong Dokan)</p>
              <p>
                ঢাকার রাস্তার সন্ধ্যার চিরচেনা টং দোকানের পরিবেশে তৈরি একটি 2.5D আর্কেড টাইম-ম্যানেজমেন্ট গেম।
                মাটির কাপের দুধ চা, গরম তেলের কড়াইয়ে ভাজা সিঙ্গারা-আলু পুরি আর ঝাল ফুচকার মজার জগতে আপনাকে স্বাগতম!
              </p>
            </>
          )}
          {mode === 'privacy' && (
            <>
              <p className="font-semibold">Effective Date: November 2026</p>
              <p>
                This game stores your high scores, stall name, and audio mute setting locally inside
                your browser using <code>localStorage</code>. No personal data is collected or sent
                to external servers.
              </p>
              <p>
                When hosted with advertising partners (such as Google AdSense), third-party cookies
                may be used to deliver relevant ads in accordance with standard browser privacy controls.
              </p>
            </>
          )}
          {mode === 'terms' && (
            <p>
              Provided free for casual entertainment. All in-game Taka (৳) currency and Dhaka street
              stall characters are fictional and for fun gameplay only.
            </p>
          )}
        </div>

        <div className="flex justify-end px-5 py-3.5 border-t border-amber-200 bg-amber-50/40">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors"
          >
            বন্ধ করুন · Close
          </button>
        </div>
      </div>
    </div>
  );
};

interface AudioSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({
  open,
  onClose,
}) => {
  const [slots, setSlots] = useState<CustomAudioSlotMeta[]>(() =>
    soundEngine.getCustomSlots()
  );
  const [recordingSlotId, setRecordingSlotId] = useState<CustomAudioSlotId | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopActiveRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setRecordingSlotId(null);
  };

  useEffect(() => {
    if (!open) {
      stopActiveRecording();
      setMicError(null);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      stopActiveRecording();
    };
  }, []);

  if (!open) return null;

  const refresh = () => setSlots(soundEngine.getCustomSlots());

  const handleFileUpload = (slotId: CustomAudioSlotId, file: File | undefined) => {
    if (!file) return;
    setMicError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        soundEngine.setCustomMp3(slotId, reader.result, file.name);
        refresh();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleRecord = async (slotId: CustomAudioSlotId) => {
    setMicError(null);
    if (recordingSlotId === slotId) {
      stopActiveRecording();
      return;
    }
    stopActiveRecording();

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setMicError('এই ব্রাউজারে সরাসরি মাইক রেকর্ডিং সাপোর্ট করছে না; অনুগ্রহ করে MP3 আপলোড করুন।');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
        recorderRef.current = null;
        setRecordingSlotId(null);

        if (blob.size > 0) {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              soundEngine.setCustomMp3(slotId, reader.result, 'নিজের ভয়েস রেকর্ডিং');
              refresh();
            }
          };
          reader.readAsDataURL(blob);
        }
      };

      recorder.start();
      setRecordingSlotId(slotId);
    } catch {
      setMicError('মাইক্রোফোন অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে Mic Allow করুন অথবা MP3 আপলোড করুন।');
      setRecordingSlotId(null);
    }
  };

  const handleTestSlot = (slotId: CustomAudioSlotId) => {
    if (soundEngine.playCustomSlot(slotId)) return;
    switch (slotId) {
      case 'slap':
        soundEngine.playGiantSlap();
        break;
      case 'police_siren':
        soundEngine.playPoliceSirenAndWhistle();
        break;
      case 'mama_scold':
        soundEngine.speakDialogue(
          'এই হারামজাদা পিচ্চি! মুখ দিয়া এখনো ফিডারের গন্ধ যায় নাই, আর তুই আইছস বিড়ি টানতে! ভাগ এখান থেইকা!',
          undefined,
          undefined,
          { role: 'mama_angry', voiceBaseName: 'mama_scold_kid', voiceVolume: 0.85, pauseMs: 300, strictMp3Only: true }
        );
        break;
      case 'chadabaz_threat':
        soundEngine.speakDialogue(
          'এই দোকানদার! এই গলিতে ব্যবসা করলে ৫০০ টাকা চান্দা বাইর কর, নইলে দোকান উল্টায়া দিমু!',
          undefined,
          undefined,
          { role: 'chadabaz', voiceBaseName: 'chadabaz_threat', voiceVolume: 0.85, pauseMs: 300, strictMp3Only: true }
        );
        break;
      case 'kid_voice':
        soundEngine.speakDialogue(
          'মামা, ডানে বামে কেউ নাই তো? চুপিচুপি একটা সিগারেট দাও না!',
          undefined,
          undefined,
          { role: 'kid', voiceBaseName: 'kid_ask', voiceVolume: 0.85, pauseMs: 300, strictMp3Only: true }
        );
        break;
      case 'customer_voice':
        soundEngine.speakDialogue(
          'ও দোকানদার, কম চিনির মালাই চা আর গরম পুরি দে তো!',
          undefined,
          undefined,
          { role: 'elderly', voiceBaseName: 'habib_chacha', voiceVolume: 0.85, pauseMs: 300, strictMp3Only: true }
        );
        break;
      case 'tea_pour':
        soundEngine.playTeaPour();
        break;
      case 'oil_sizzle':
        soundEngine.playOilSizzle();
        break;
      case 'coin_clink':
        soundEngine.playCoinClink(2);
        break;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-settings-title"
    >
      <div className="bg-[#FFFDF7] border-2 border-amber-400 rounded-2xl w-full max-w-[448px] shadow-2xl overflow-hidden text-[#1F1915]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-200 bg-amber-50/70">
          <div className="flex items-center gap-2.5">
            <Volume2 className="w-5 h-5 text-amber-700" aria-hidden="true" />
            <h2 id="audio-settings-title" className="text-lg font-bold">
              ভয়েস স্টুডিও (Record / Upload MP3)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors"
            aria-label="Close audio settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[65vh] overflow-y-auto space-y-3">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <span>
              স্বাভাবিক বাংলাদেশি বাংলা ভয়েস ও কমেডি কার্টুন SFX চালু আছে। চাইলে নিচের যেকোনো স্লটে <strong>নিজের ভয়েস রেকর্ড</strong> বা <strong>.MP3</strong> ফাইল সেট করতে পারেন!
            </span>
            <button
              type="button"
              onClick={() => soundEngine.playSoundTest()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>টেস্ট ভয়েস · Test Sound</span>
            </button>
          </div>

          {micError && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800">
              {micError}
            </div>
          )}

          <div className="space-y-2">
            {slots.map((slot) => {
              const isRecordingThis = recordingSlotId === slot.id;
              return (
                <div
                  key={slot.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-amber-200 bg-white"
                >
                  <div>
                    <p className="font-bold text-sm">{slot.labelBn}</p>
                    <p className="text-xs text-amber-900/70">
                      {slot.fileName
                        ? `Custom: ${slot.fileName}`
                        : `${slot.labelEn} · Bengali Voice / Cartoon SFX`}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleTestSlot(slot.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>শুনুন</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleRecord(slot.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        isRecordingThis
                          ? 'bg-red-600 text-white animate-pulse'
                          : 'bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200'
                      }`}
                    >
                      {isRecordingThis ? (
                        <>
                          <Square className="w-3 h-3 fill-current" />
                          <span>থামান</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5" />
                          <span>রেকর্ড</span>
                        </>
                      )}
                    </button>

                    <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>MP3</span>
                      <input
                        type="file"
                        accept="audio/mpeg,audio/mp3,audio/*"
                        className="hidden"
                        onChange={(e) => {
                          handleFileUpload(slot.id, e.target.files?.[0]);
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>

                    {slot.fileName && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.clearCustomMp3(slot.id);
                          refresh();
                        }}
                        className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 transition-colors"
                        aria-label={`Remove custom audio for ${slot.labelEn}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end px-5 py-3.5 border-t border-amber-200 bg-amber-50/40">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors"
          >
            বন্ধ করুন · Done
          </button>
        </div>
      </div>
    </div>
  );
};

interface PlayerNameModalProps {
  open: boolean;
  mode: 'start' | 'rename';
  initialName: string;
  onClose: () => void;
  onSave: (cleanName: string) => void;
}

export const PlayerNameModal: React.FC<PlayerNameModalProps> = ({
  open,
  mode,
  initialName,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState(initialName);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setDraft(initialName);
      setErrorMsg(null);
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
    }
  }, [open, initialName]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!cleaned) {
      setErrorMsg('⚠️ আগে তোমার নাম লিখতে হবে, নাহলে গেম শুরু হবে না!');
      inputRef.current?.focus();
      return;
    }
    setErrorMsg(null);
    onSave(cleaned);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-name-modal-title"
    >
      <div className="w-full max-w-[410px] bg-[#FFFDF7] text-[#1F1915] border-[3px] border-[#1A0F0A] rounded-3xl shadow-[0_12px_32px_rgba(0,0,0,0.65),0_8px_0_#1A0F0A] overflow-hidden">
        <div className="rickshaw-awning h-2.5 w-full border-b-2 border-[#1A0F0A]" />
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
            <h2 id="player-name-modal-title" className="text-base sm:text-lg font-bold leading-snug">
              লিডারবোর্ডে নাম তুলতে আগে তোমার নাম সেট করো!
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 pt-2 pb-5 space-y-3">
          <div>
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="তোমার নাম লেখো..."
              maxLength={40}
              aria-label="তোমার নাম লেখো"
              className="w-full px-3.5 py-3 rounded-xl bg-white border-[2.5px] border-[#1A0F0A] text-sm sm:text-base font-bold text-[#1F1915] placeholder:text-[#1F1915]/45 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            {errorMsg && (
              <p className="mt-2 text-xs sm:text-sm font-bold text-red-600" role="alert">
                {errorMsg}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white border-[3px] border-[#1A0F0A] shadow-[0_4px_0_#1A0F0A] active:translate-y-0.5 active:shadow-none font-bold text-sm sm:text-base transition-all cursor-pointer"
          >
            {mode === 'start' ? 'সেভ করে খেলা শুরু করো' : 'নাম সেভ করো'}
          </button>
        </form>
      </div>
    </div>
  );
};

