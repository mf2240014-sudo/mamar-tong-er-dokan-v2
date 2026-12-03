import { VoiceProsody } from '../types/game';

const MUTE_STORAGE_KEY = 'mamar_stall_muted_v2';
const CUSTOM_MP3_STORAGE_KEY = 'mamar_stall_custom_mp3_v1';

export type VoiceRole =
  | 'mama'
  | 'mama_cheerful'
  | 'mama_angry'
  | 'elderly'
  | 'adult'
  | 'kid'
  | 'youth_swagger'
  | 'chadabaz'
  | 'police';

export type CustomAudioSlotId =
  | 'slap'
  | 'police_siren'
  | 'mama_scold'
  | 'chadabaz_threat'
  | 'kid_voice'
  | 'customer_voice'
  | 'tea_pour'
  | 'oil_sizzle'
  | 'coin_clink';

export interface CustomAudioSlotMeta {
  id: CustomAudioSlotId;
  labelBn: string;
  labelEn: string;
  fileName?: string;
  dataUrl?: string;
}

export const CUSTOM_AUDIO_SLOT_DEFS: Array<{
  id: CustomAudioSlotId;
  labelBn: string;
  labelEn: string;
}> = [
  { id: 'slap', labelBn: 'থাপ্পড়ের শব্দ (ঠাস!)', labelEn: 'Giant Slap SFX' },
  { id: 'police_siren', labelBn: 'পুলিশ সাইরেন ও বাঁশি', labelEn: 'Police Siren & Whistle' },
  { id: 'mama_scold', labelBn: 'মামার ভয়েস / ধমক', labelEn: 'Mama Voice / Scold' },
  { id: 'chadabaz_threat', labelBn: 'চাঁদাবাজের হুমকি ভয়েস', labelEn: 'Chadabaz Threat Voice' },
  { id: 'kid_voice', labelBn: 'দুষ্টু ছাত্রের ভয়েস', labelEn: 'School Kid Voice' },
  { id: 'customer_voice', labelBn: 'ক্রেতার ভয়েস', labelEn: 'Customer Voice' },
  { id: 'tea_pour', labelBn: 'চা ঢালার শব্দ', labelEn: 'Tea Pouring SFX' },
  { id: 'oil_sizzle', labelBn: 'গরম তেলের ছ্যাঁক', labelEn: 'Hot Oil Sizzle SFX' },
  { id: 'coin_clink', labelBn: 'টাকা (৳) কয়েন শব্দ', labelEn: 'Taka Coin Clink SFX' },
];

export interface SpeakDialogueOptions {
  role?: VoiceRole;
  slot?: CustomAudioSlotId;
  voiceFile?: string;
  voiceBaseName?: string;
  voiceVolume?: number;
  prosody?: VoiceProsody;
  pauseMs?: number;
  strictMp3Only?: boolean;
  onAudioEnd?: () => void;
}

export interface PlayVoiceFileOptions {
  volume?: number;
  pauseMs?: number;
  fallbackText?: string;
  role?: VoiceRole;
  slot?: CustomAudioSlotId;
  prosody?: VoiceProsody;
  strictMp3Only?: boolean;
  onStart?: () => void;
  onAudioEnd?: () => void;
  onFinish?: () => void;
}

export interface DialogueSequenceStep {
  text: string;
  onStart?: () => void;
  onAudioEnd?: () => void;
  options?: SpeakDialogueOptions;
}

const DIALOGUE_VOLUME = 0.65;
const STUDIO_VOICE_VOLUME = 0.85;
const STUDIO_POST_PAUSE_MS = 400;
const FADE_DURATION_MS = 50;

interface ResolvedProsody {
  rate: string;
  pitch: string;
  rateNum: number;
  pitchNum: number;
  volume: number;
}

const DEFAULT_ROLE_PROSODY: Record<VoiceRole, ResolvedProsody> = {
  mama: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
  mama_cheerful: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
  mama_angry: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
  elderly: { rate: '-15%', pitch: '-25%', rateNum: 0.85, pitchNum: 0.75, volume: 0.65 },
  adult: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
  kid: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
  youth_swagger: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
  chadabaz: { rate: '-12%', pitch: '-26%', rateNum: 0.88, pitchNum: 0.74, volume: 0.75 },
  police: { rate: '-5%', pitch: '-12%', rateNum: 0.95, pitchNum: 0.88, volume: 0.75 },
};

class ArcadeSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted: boolean = false;
  private noiseBuffer: AudioBuffer | null = null;
  private customSlots: Partial<Record<CustomAudioSlotId, { dataUrl: string; fileName: string }>> =
    {};

  // Strict Sequential Audio Lock state
  private currentAudio: HTMLAudioElement | null = null;
  private currentAudioCleanup: (() => void) | null = null;
  private sfxAudio: HTMLAudioElement | null = null;
  private pendingTimers: Set<ReturnType<typeof globalThis.setTimeout>> = new Set();
  private speechEpoch: number = 0;
  private speaking: boolean = false;
  private speakingListeners: Set<(speaking: boolean) => void> = new Set();

  private mp3BlobCache: Map<string, string> = new Map();
  private resolvedVoiceUrlCache: Map<string, string | null> = new Map();
  private inFlightTts: Map<string, Promise<string | null>> = new Map();
  private proxyUnavailable: boolean = false;
  private unlocked: boolean = false;

  // Ambient Soundscape (Soft Dhaka Street)
  private streetActive: boolean = false;
  private rushHourMode: boolean = false;
  private streetBellTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
  private rushPulseTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
  private rushBeatStep: number = 0;
  private streetHumSource: AudioBufferSourceNode | null = null;
  private streetHumGain: GainNode | null = null;

  constructor() {
    this.muted = false;
    try {
      const storedMute = localStorage.getItem(MUTE_STORAGE_KEY);
      if (storedMute === 'true') {
        this.muted = true;
      }
      const rawSlots = localStorage.getItem(CUSTOM_MP3_STORAGE_KEY);
      if (rawSlots) {
        const parsed = JSON.parse(rawSlots);
        if (parsed && typeof parsed === 'object') {
          this.customSlots = parsed;
        }
      }
    } catch {
      this.muted = false;
    }
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }

  public onSpeakingChange(listener: (speaking: boolean) => void): () => void {
    this.speakingListeners.add(listener);
    return () => {
      this.speakingListeners.delete(listener);
    };
  }

  private setSpeaking(val: boolean) {
    if (this.speaking === val) return;
    this.speaking = val;
    this.speakingListeners.forEach((fn) => fn(val));
  }

  private scheduleTimer(fn: () => void, ms: number): ReturnType<typeof globalThis.setTimeout> {
    const id = globalThis.setTimeout(() => {
      this.pendingTimers.delete(id);
      fn();
    }, ms);
    this.pendingTimers.add(id);
    return id;
  }

  private clearTimer(id: ReturnType<typeof globalThis.setTimeout> | null) {
    if (!id) return;
    globalThis.clearTimeout(id);
    this.pendingTimers.delete(id);
  }

  /**
   * Unlocks Web Audio API immediately on user gesture so autoplay restrictions never silence SFX.
   */
  public unlockAudio(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      if (!this.unlocked) {
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
        this.unlocked = true;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
      }
      return true;
    } catch {
      return false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(this.muted));
    } catch {
      // ignore
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1.0, this.ctx.currentTime);
    }
    if (this.muted) {
      this.stopSpeech();
      this.stopAllAmbienceNodes();
    } else {
      if (this.streetActive) this.startStreetAmbienceNodes();
    }
  }

  public toggleMute(): boolean {
    this.unlockAudio();
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playTap();
    }
    return this.muted;
  }

  public getCustomSlots(): CustomAudioSlotMeta[] {
    return CUSTOM_AUDIO_SLOT_DEFS.map((def) => ({
      ...def,
      fileName: this.customSlots[def.id]?.fileName,
      dataUrl: this.customSlots[def.id]?.dataUrl,
    }));
  }

  public setCustomMp3(slotId: CustomAudioSlotId, dataUrl: string, fileName: string) {
    this.customSlots[slotId] = { dataUrl, fileName };
    this.persistCustomSlots();
  }

  public clearCustomMp3(slotId: CustomAudioSlotId) {
    delete this.customSlots[slotId];
    this.persistCustomSlots();
  }

  private persistCustomSlots() {
    try {
      localStorage.setItem(CUSTOM_MP3_STORAGE_KEY, JSON.stringify(this.customSlots));
    } catch {
      // Ignore storage quota overflow gracefully
    }
  }

  /**
   * Immediately halts any currently playing `currentAudio` and cancels pending dialogue timers.
   */
  public stopSpeech() {
    this.speechEpoch += 1;
    this.pendingTimers.forEach((id) => globalThis.clearTimeout(id));
    this.pendingTimers.clear();

    if (this.currentAudioCleanup) {
      try {
        this.currentAudioCleanup();
      } catch {
        // ignore
      }
      this.currentAudioCleanup = null;
    }

    if (this.currentAudio) {
      try {
        this.currentAudio.onplaying = null;
        this.currentAudio.ontimeupdate = null;
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.currentAudio = null;
    }

    if (this.sfxAudio) {
      try {
        this.sfxAudio.pause();
        this.sfxAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.sfxAudio = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }

    this.setSpeaking(false);
  }

  public playCustomSlot(slotId: CustomAudioSlotId, onEnded?: () => void): boolean {
    if (this.muted || typeof window === 'undefined') return false;
    const entry = this.customSlots[slotId];
    if (!entry?.dataUrl) return false;
    const isSfxSlot =
      slotId === 'tea_pour' ||
      slotId === 'oil_sizzle' ||
      slotId === 'coin_clink' ||
      slotId === 'slap' ||
      slotId === 'police_siren';
    if (isSfxSlot) {
      try {
        if (this.sfxAudio) {
          this.sfxAudio.pause();
          this.sfxAudio.currentTime = 0;
        }
        const audio = new Audio(entry.dataUrl);
        audio.volume = 0.72;
        this.sfxAudio = audio;
        audio.onended = () => {
          if (this.sfxAudio === audio) this.sfxAudio = null;
          onEnded?.();
        };
        audio.onerror = () => {
          if (this.sfxAudio === audio) this.sfxAudio = null;
          onEnded?.();
        };
        void audio.play().catch(() => onEnded?.());
      } catch {
        onEnded?.();
      }
      return true;
    }

    this.stopSpeech();
    const myEpoch = this.speechEpoch;
    this.setSpeaking(true);
    this.playManagedAudio(
      entry.dataUrl,
      1.0,
      myEpoch,
      () => {},
      () => {
        this.setSpeaking(false);
        onEnded?.();
      },
      () => {
        this.setSpeaking(false);
        onEnded?.();
      }
    );
    return true;
  }

  private playManagedAudio(
    url: string,
    playbackRate: number,
    myEpoch: number,
    onPlaying: () => void,
    onEnded: () => void,
    onError: () => void,
    targetVolume: number = DIALOGUE_VOLUME,
    preservePitch: boolean = true,
    immediateVolume: boolean = false
  ) {
    if (myEpoch !== this.speechEpoch || typeof window === 'undefined') return;

    // Ensure global currentAudio is stopped before creating new Audio
    if (this.currentAudioCleanup) {
      try {
        this.currentAudioCleanup();
      } catch {
        // ignore
      }
      this.currentAudioCleanup = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.onplaying = null;
        this.currentAudio.ontimeupdate = null;
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.currentAudio = null;
    }

    try {
      const clampedVol = Math.max(0.05, Math.min(1.0, targetVolume));
      const audio = new Audio(url);
      audio.preload = 'auto';
      audio.volume = clampedVol;
      audio.playbackRate = playbackRate;
      const pitchedAudio = audio as HTMLAudioElement & {
        preservesPitch?: boolean;
        mozPreservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
      };
      pitchedAudio.preservesPitch = preservePitch;
      pitchedAudio.mozPreservesPitch = preservePitch;
      pitchedAudio.webkitPreservesPitch = preservePitch;
      this.currentAudio = audio;

      let endedOrErrored = false;
      let startedPlaying = false;
      let fadeOutStarted = false;
      let volumeRafId: number | null = null;
      let loadStallTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
      let voiceGainNode: GainNode | null = null;
      let sourceNode: MediaElementAudioSourceNode | null = null;
      let warmFilter: BiquadFilterNode | null = null;
      let normalizer: DynamicsCompressorNode | null = null;

      // Same-origin blob:/data: streams can be cleanly normalized & soft-faded via Web Audio
      const canUseWebAudioGraph =
        (url.startsWith('blob:') || url.startsWith('data:')) &&
        this.ctx !== null &&
        this.ctx.state === 'running';

      if (canUseWebAudioGraph && this.ctx) {
        try {
          const ctx = this.ctx;
          sourceNode = ctx.createMediaElementSource(audio);

          // Gentle 7.5kHz warmth lowpass removes harsh neural sibilance
          warmFilter = ctx.createBiquadFilter();
          warmFilter.type = 'lowpass';
          warmFilter.frequency.setValueAtTime(7500, ctx.currentTime);
          warmFilter.Q.value = 0.6;

          // Clean audio normalization so peaks never clip or sound harsh
          normalizer = ctx.createDynamicsCompressor();
          normalizer.threshold.setValueAtTime(-20, ctx.currentTime);
          normalizer.knee.setValueAtTime(18, ctx.currentTime);
          normalizer.ratio.setValueAtTime(3.2, ctx.currentTime);
          normalizer.attack.setValueAtTime(0.004, ctx.currentTime);
          normalizer.release.setValueAtTime(0.14, ctx.currentTime);

          voiceGainNode = ctx.createGain();
          voiceGainNode.gain.setValueAtTime(0.001, ctx.currentTime);

          sourceNode.connect(warmFilter);
          warmFilter.connect(normalizer);
          normalizer.connect(voiceGainNode);
          voiceGainNode.connect(ctx.destination);
        } catch {
          sourceNode = null;
          warmFilter = null;
          normalizer = null;
          voiceGainNode = null;
        }
      }

      const rampElementVolume = (fromVol: number, toVol: number, durationMs: number) => {
        if (volumeRafId !== null) {
          cancelAnimationFrame(volumeRafId);
          volumeRafId = null;
        }
        const start = performance.now();
        audio.volume = fromVol;
        const tick = (now: number) => {
          if (endedOrErrored || myEpoch !== this.speechEpoch) return;
          const t = Math.min(1, (now - start) / durationMs);
          audio.volume = fromVol + (toVol - fromVol) * t;
          if (t < 1) {
            volumeRafId = requestAnimationFrame(tick);
          } else {
            volumeRafId = null;
          }
        };
        volumeRafId = requestAnimationFrame(tick);
      };

      const cleanupAudioNodes = () => {
        if (loadStallTimer !== null) {
          globalThis.clearTimeout(loadStallTimer);
          loadStallTimer = null;
        }
        if (volumeRafId !== null) {
          cancelAnimationFrame(volumeRafId);
          volumeRafId = null;
        }
        try {
          sourceNode?.disconnect();
          warmFilter?.disconnect();
          normalizer?.disconnect();
          voiceGainNode?.disconnect();
        } catch {
          // ignore
        }
        sourceNode = null;
        warmFilter = null;
        normalizer = null;
        voiceGainNode = null;
      };

      this.currentAudioCleanup = cleanupAudioNodes;

      // Guard against remote TTS streams stalling silently without firing onplaying/onerror
      loadStallTimer = globalThis.setTimeout(() => {
        if (endedOrErrored || startedPlaying || myEpoch !== this.speechEpoch) return;
        endedOrErrored = true;
        cleanupAudioNodes();
        try {
          audio.onplaying = null;
          audio.ontimeupdate = null;
          audio.onended = null;
          audio.onerror = null;
          audio.pause();
        } catch {
          // ignore
        }
        if (this.currentAudioCleanup === cleanupAudioNodes) {
          this.currentAudioCleanup = null;
        }
        if (this.currentAudio === audio) {
          this.currentAudio = null;
        }
        onError();
      }, 2600);

      audio.onplaying = () => {
        if (myEpoch !== this.speechEpoch || endedOrErrored) return;
        startedPlaying = true;
        if (loadStallTimer !== null) {
          globalThis.clearTimeout(loadStallTimer);
          loadStallTimer = null;
        }
        audio.playbackRate = playbackRate;
        if (immediateVolume) {
          audio.volume = clampedVol;
        } else {
          const fadeSec = FADE_DURATION_MS / 1000;
          if (voiceGainNode && this.ctx) {
            const now = this.ctx.currentTime;
            voiceGainNode.gain.cancelScheduledValues(now);
            voiceGainNode.gain.setValueAtTime(0.001, now);
            voiceGainNode.gain.linearRampToValueAtTime(1.0, now + fadeSec);
          } else {
            rampElementVolume(0, clampedVol, FADE_DURATION_MS);
          }
        }
        onPlaying();
      };

      audio.ontimeupdate = () => {
        if (immediateVolume || fadeOutStarted || endedOrErrored || myEpoch !== this.speechEpoch) {
          return;
        }
        if (!Number.isFinite(audio.duration) || audio.duration <= 0.16) return;
        const remaining = (audio.duration - audio.currentTime) / Math.max(0.5, playbackRate);
        if (remaining <= 0.065) {
          fadeOutStarted = true;
          const fadeSec = FADE_DURATION_MS / 1000;
          if (voiceGainNode && this.ctx) {
            const now = this.ctx.currentTime;
            voiceGainNode.gain.cancelScheduledValues(now);
            voiceGainNode.gain.setValueAtTime(voiceGainNode.gain.value, now);
            voiceGainNode.gain.linearRampToValueAtTime(0.001, now + fadeSec);
          } else {
            rampElementVolume(audio.volume, 0, FADE_DURATION_MS);
          }
        }
      };

      audio.onended = () => {
        if (endedOrErrored) return;
        endedOrErrored = true;
        cleanupAudioNodes();
        if (this.currentAudioCleanup === cleanupAudioNodes) {
          this.currentAudioCleanup = null;
        }
        if (this.currentAudio === audio) {
          this.currentAudio = null;
        }
        if (myEpoch !== this.speechEpoch) return;
        onEnded();
      };

      audio.onerror = () => {
        if (endedOrErrored) return;
        endedOrErrored = true;
        cleanupAudioNodes();
        if (this.currentAudioCleanup === cleanupAudioNodes) {
          this.currentAudioCleanup = null;
        }
        if (this.currentAudio === audio) {
          this.currentAudio = null;
        }
        if (myEpoch !== this.speechEpoch) return;
        onError();
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (endedOrErrored) return;
          endedOrErrored = true;
          cleanupAudioNodes();
          if (this.currentAudioCleanup === cleanupAudioNodes) {
            this.currentAudioCleanup = null;
          }
          if (this.currentAudio === audio) {
            this.currentAudio = null;
          }
          if (myEpoch !== this.speechEpoch) return;
          onError();
        });
      }
    } catch {
      if (myEpoch === this.speechEpoch) {
        onError();
      }
    }
  }

  private resolveProsody(role: VoiceRole, prosody?: VoiceProsody): ResolvedProsody {
    const def = DEFAULT_ROLE_PROSODY[role] || DEFAULT_ROLE_PROSODY.adult;
    return {
      rate: prosody?.rate || def.rate,
      pitch: prosody?.pitch || def.pitch,
      rateNum: prosody?.rateNum ?? def.rateNum,
      pitchNum: prosody?.pitchNum ?? def.pitchNum,
      volume: prosody?.volume ?? def.volume,
    };
  }

  private buildCacheKey(text: string, role: VoiceRole, prosody?: VoiceProsody): string {
    const { rate, pitch } = this.resolveProsody(role, prosody);
    return `${role}|${rate}|${pitch}|${text.trim()}`;
  }

  private fetchProxyTtsBlobUrl(
    text: string,
    role: VoiceRole,
    prosody?: VoiceProsody
  ): Promise<string | null> {
    if (typeof window === 'undefined' || this.proxyUnavailable || !text.trim()) {
      return Promise.resolve(null);
    }

    const clean = text.trim();
    const { rate, pitch } = this.resolveProsody(role, prosody);
    const cacheKey = this.buildCacheKey(clean, role, { rate, pitch });

    const cached = this.mp3BlobCache.get(cacheKey);
    if (cached) return Promise.resolve(cached);

    const existing = this.inFlightTts.get(cacheKey);
    if (existing) return existing;

    const controller = new AbortController();
    const timeoutId = globalThis.setTimeout(() => controller.abort(), 4500);

    const endpoint = `/api/tts?text=${encodeURIComponent(clean)}&role=${encodeURIComponent(
      role
    )}&rate=${encodeURIComponent(rate)}&pitch=${encodeURIComponent(pitch)}`;

    const req = fetch(endpoint, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 404) {
            this.proxyUnavailable = true;
          }
          return null;
        }
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('audio') && !contentType.includes('octet-stream')) {
          return null;
        }
        const blob = await res.blob();
        if (!blob || blob.size === 0) return null;

        const blobUrl = URL.createObjectURL(blob);
        if (this.mp3BlobCache.size >= 140) {
          const oldestKey = this.mp3BlobCache.keys().next().value;
          if (oldestKey) {
            const oldUrl = this.mp3BlobCache.get(oldestKey);
            if (oldUrl) URL.revokeObjectURL(oldUrl);
            this.mp3BlobCache.delete(oldestKey);
          }
        }
        this.mp3BlobCache.set(cacheKey, blobUrl);
        return blobUrl;
      })
      .catch(() => null)
      .finally(() => {
        globalThis.clearTimeout(timeoutId);
        this.inFlightTts.delete(cacheKey);
      });

    this.inFlightTts.set(cacheKey, req);
    return req;
  }

  public prefetchBengali(text: string, role: VoiceRole = 'adult', prosody?: VoiceProsody) {
    if (this.muted || this.proxyUnavailable || typeof window === 'undefined' || !text.trim()) {
      return;
    }
    const chunks = this.splitBengaliChunks(text, 74);
    for (const chunk of chunks) {
      void this.fetchProxyTtsBlobUrl(chunk, role, prosody);
    }
  }

  private splitBengaliChunks(text: string, maxLen: number = 74): string[] {
    const clean = text
      .replace(/\.\.\./g, ', ')
      .replace(/—/g, ', ')
      .replace(/([।!?,;]+)(?=[^\s।!?,;])/g, '$1 ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return [];
    if (clean.length <= maxLen) return [clean];

    const rawClauses = clean.split(/(?<=[।!?,;])\s+/);
    const clauses: string[] = [];

    for (const raw of rawClauses) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      if (trimmed.length <= maxLen) {
        clauses.push(trimmed);
        continue;
      }
      // Split oversized clause along word boundaries so every chunk stays under maxLen
      const words = trimmed.split(/\s+/);
      let piece = '';
      for (const word of words) {
        if (!word) continue;
        if (piece && piece.length + 1 + word.length > maxLen) {
          clauses.push(piece);
          piece = word;
        } else {
          piece = piece ? `${piece} ${word}` : word;
        }
      }
      if (piece) clauses.push(piece);
    }

    const chunks: string[] = [];
    let buf = '';
    for (const clause of clauses) {
      if (buf && buf.length + 1 + clause.length > maxLen) {
        chunks.push(buf);
        buf = clause;
      } else {
        buf = buf ? `${buf} ${clause}` : clause;
      }
    }
    if (buf) chunks.push(buf);
    return chunks;
  }

  private getDirectTranslateTtsUrl(chunk: string): string {
    return `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=bn&q=${encodeURIComponent(
      chunk
    )}`;
  }

  /**
   * Gentle soft comic bubble pop used only if completely offline & all TTS sources fail.
   */
  public playBubblePop() {
    this.playTone(380, 0.065, 'sine', 0.18, 0, 620);
  }

  /**
   * Resolves & plays a studio voice file by baseName (trying `/voices/${baseName}.mp3.mp3` then `.mp3` at volume 0.85).
   * Waits for `onended` + 400ms pause before calling `onFinish`. Falls back cleanly if missing.
   */
  public playVoiceFile(baseName: string, options?: PlayVoiceFileOptions) {
    this.speakDialogue(options?.fallbackText || '', options?.onStart, options?.onFinish, {
      voiceBaseName: baseName,
      voiceVolume: options?.volume ?? STUDIO_VOICE_VOLUME,
      pauseMs: options?.pauseMs ?? STUDIO_POST_PAUSE_MS,
      role: options?.role,
      slot: options?.slot,
      prosody: options?.prosody,
      strictMp3Only: options?.strictMp3Only,
      onAudioEnd: options?.onAudioEnd,
    });
  }

  /**
   * Strict Sequential Dialogue Queue (Zero Overlap):
   * Plays each voice/dialogue step one after another; waits for `onended` + 400ms silence
   * before starting the next step. Clicking any button or spawning a new character
   * calls `stopSpeech()`, immediately pausing/resetting active audio and cancelling queued steps.
   */
  public speakSequence(steps: DialogueSequenceStep[], onSequenceDone?: () => void) {
    this.unlockAudio();
    this.stopSpeech();

    const validSteps = steps.filter(
      (s) => s.text.trim().length > 0 || Boolean(s.options?.voiceBaseName || s.options?.voiceFile)
    );
    if (validSteps.length === 0) {
      onSequenceDone?.();
      return;
    }

    const myEpoch = this.speechEpoch;
    this.setSpeaking(true);

    const runStep = (idx: number) => {
      if (myEpoch !== this.speechEpoch) return;
      if (idx >= validSteps.length) {
        this.setSpeaking(false);
        onSequenceDone?.();
        return;
      }
      const step = validSteps[idx];
      const hasNext = idx + 1 < validSteps.length;
      const stepOptions: SpeakDialogueOptions = {
        ...step.options,
        pauseMs: step.options?.pauseMs ?? (hasNext ? STUDIO_POST_PAUSE_MS : STUDIO_POST_PAUSE_MS),
        onAudioEnd: step.onAudioEnd ?? step.options?.onAudioEnd,
      };
      this.runSpeechStep(
        step.text,
        myEpoch,
        step.onStart,
        () => {
          if (myEpoch !== this.speechEpoch) return;
          runStep(idx + 1);
        },
        stepOptions
      );
    };

    runStep(0);
  }

  /**
   * Strict Sequential Audio Lock + Sentence Chunking:
   * - Plays studio MP3 files (`/voices/*.mp3.mp3` or `/voices/*.mp3`) first at volume 0.85.
   * - Falls back to Bengali TTS (splitting > 74 chars at punctuation marks) if unmapped or missing.
   * - Fires `onFinish()` ONLY after `onended` + 400ms pause so voice acting is never cut off.
   */
  public speakDialogue(
    text: string,
    onStart?: () => void,
    onFinish?: () => void,
    options?: SpeakDialogueOptions
  ) {
    this.unlockAudio();
    this.stopSpeech();

    const myEpoch = this.speechEpoch;
    this.setSpeaking(true);
    this.runSpeechStep(
      text,
      myEpoch,
      onStart,
      () => {
        if (myEpoch !== this.speechEpoch) return;
        this.setSpeaking(false);
        onFinish?.();
      },
      options
    );
  }

  private runSpeechStep(
    text: string,
    myEpoch: number,
    onStart?: () => void,
    onFinish?: () => void,
    options?: SpeakDialogueOptions
  ) {
    const role = options?.role || 'adult';
    const slot = options?.slot;
    const voiceBaseName = options?.voiceBaseName;
    const voiceFile = options?.voiceFile;
    const voiceVolume = options?.voiceVolume ?? STUDIO_VOICE_VOLUME;
    const prosody = options?.prosody;
    const pauseMs = options?.pauseMs ?? STUDIO_POST_PAUSE_MS;

    let started = false;
    let finished = false;
    let loadFallbackTimer: ReturnType<typeof globalThis.setTimeout> | null = null;

    const fireStart = () => {
      if (myEpoch !== this.speechEpoch || started) return;
      started = true;
      this.clearTimer(loadFallbackTimer);
      loadFallbackTimer = null;
      onStart?.();
    };

    const onAudioEnd = options?.onAudioEnd;

    const fireFinish = (delayMs: number = pauseMs) => {
      if (myEpoch !== this.speechEpoch || finished) return;
      finished = true;
      this.clearTimer(loadFallbackTimer);
      loadFallbackTimer = null;
      fireStart();
      onAudioEnd?.();

      const complete = () => {
        if (myEpoch !== this.speechEpoch) return;
        onFinish?.();
      };

      if (delayMs > 0) {
        this.scheduleTimer(complete, delayMs);
      } else {
        complete();
      }
    };

    const chunks = this.splitBengaliChunks(text, 74);
    const hasStudioVoice = Boolean(voiceBaseName || voiceFile);
    if (chunks.length === 0 && !hasStudioVoice) {
      fireStart();
      fireFinish(0);
      return;
    }

    // Muted mode: show bubble immediately and complete cleanly after reading/event delay
    if (this.muted || typeof window === 'undefined') {
      fireStart();
      this.scheduleTimer(() => fireFinish(0), chunks.length > 0 ? 1200 : 80);
      return;
    }

    // Safety timer (850ms): reveal bubble quickly if audio is still buffering
    loadFallbackTimer = this.scheduleTimer(() => {
      fireStart();
    }, 850);

    const strictMp3Only = Boolean(options?.strictMp3Only);

    const startTtsPipeline = () => {
      if (myEpoch !== this.speechEpoch) return;
      // Custom Voice Studio recording / MP3 override (if user uploaded one)
      const customEntry = slot ? this.customSlots[slot] : undefined;
      if (customEntry?.dataUrl) {
        this.playManagedAudio(
          customEntry.dataUrl,
          1.0,
          myEpoch,
          fireStart,
          () => fireFinish(pauseMs),
          () => {
            this.playBubblePop();
            fireStart();
            this.scheduleTimer(() => fireFinish(pauseMs), 1000);
          }
        );
        return;
      }

      if (chunks.length === 0) {
        fireStart();
        fireFinish(0);
        return;
      }

      // Strict Sync Rule: when no exact matching .mp3 exists, play only clean pop SFX (never wrong audio or TTS)
      if (strictMp3Only) {
        this.playBubblePop();
        fireStart();
        this.scheduleTimer(() => fireFinish(pauseMs), 950);
        return;
      }

      playChunkAt(0);
    };

    const playChunkOfflineFallback = (isFirstChunk: boolean, onChunkDone: () => void) => {
      if (myEpoch !== this.speechEpoch) return;
      if (isFirstChunk) this.playBubblePop();
      fireStart();
      this.scheduleTimer(onChunkDone, 850);
    };

    const resolvedVoice = this.resolveProsody(role, prosody);

    const playChunkBrowserSynth = (
      chunkText: string,
      isFirstChunk: boolean,
      onChunkDone: () => void
    ) => {
      if (
        myEpoch !== this.speechEpoch ||
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        typeof SpeechSynthesisUtterance === 'undefined'
      ) {
        playChunkOfflineFallback(isFirstChunk, onChunkDone);
        return;
      }

      try {
        const synth = window.speechSynthesis;
        const voices = synth.getVoices();
        const bnVoice =
          voices.find((v) => v.lang.toLowerCase() === 'bn-bd') ||
          voices.find((v) => v.lang.toLowerCase() === 'bn-in') ||
          voices.find((v) => v.lang.toLowerCase().startsWith('bn'));

        if (voices.length > 0 && !bnVoice) {
          playChunkOfflineFallback(isFirstChunk, onChunkDone);
          return;
        }

        synth.cancel();
        const utterance = new SpeechSynthesisUtterance(chunkText);
        utterance.lang = bnVoice?.lang || 'bn-BD';
        if (bnVoice) utterance.voice = bnVoice;
        utterance.rate = resolvedVoice.rateNum;
        utterance.pitch = resolvedVoice.pitchNum;
        utterance.volume = resolvedVoice.volume;

        let settled = false;
        const maxWaitMs = Math.max(2800, Math.min(5500, chunkText.length * 115));
        const synthGuardTimer = this.scheduleTimer(() => {
          if (settled || myEpoch !== this.speechEpoch) return;
          settled = true;
          try {
            synth.cancel();
          } catch {
            // ignore
          }
          onChunkDone();
        }, maxWaitMs);

        utterance.onstart = () => {
          if (myEpoch !== this.speechEpoch || settled) return;
          fireStart();
        };

        utterance.onend = () => {
          if (settled || myEpoch !== this.speechEpoch) return;
          settled = true;
          this.clearTimer(synthGuardTimer);
          onChunkDone();
        };

        utterance.onerror = () => {
          if (settled || myEpoch !== this.speechEpoch) return;
          settled = true;
          this.clearTimer(synthGuardTimer);
          playChunkOfflineFallback(isFirstChunk, onChunkDone);
        };

        synth.speak(utterance);
        this.scheduleTimer(() => {
          if (!settled && myEpoch === this.speechEpoch) fireStart();
        }, 120);
      } catch {
        playChunkOfflineFallback(isFirstChunk, onChunkDone);
      }
    };

    const playChunkDirectTranslate = (
      chunkText: string,
      isFirstChunk: boolean,
      onChunkDone: () => void
    ) => {
      if (myEpoch !== this.speechEpoch) return;
      // Blend requested pitch/rate lightly so fallback Google Translate TTS preserves character mood
      const pitchTilt = 1 + (resolvedVoice.pitchNum - 1) * 0.38;
      const fallbackRate = Math.max(0.76, Math.min(1.18, resolvedVoice.rateNum * pitchTilt));
      const needsPitchShift = Math.abs(resolvedVoice.pitchNum - 1) > 0.04;
      this.playManagedAudio(
        this.getDirectTranslateTtsUrl(chunkText),
        fallbackRate,
        myEpoch,
        fireStart,
        onChunkDone,
        () => playChunkBrowserSynth(chunkText, isFirstChunk, onChunkDone),
        resolvedVoice.volume,
        !needsPitchShift
      );
    };

    // 2. Sequential Chunk Playback via /api/tts -> Google Translate TTS -> Browser bn SpeechSynthesis
    const playChunkAt = (idx: number) => {
      if (myEpoch !== this.speechEpoch) return;
      if (idx >= chunks.length) {
        fireFinish(pauseMs);
        return;
      }

      const chunkText = chunks[idx];
      const nextChunk = chunks[idx + 1];
      const isFirstChunk = idx === 0;
      const advance = () => playChunkAt(idx + 1);

      // Prefetch the next chunk immediately while the current chunk prepares/plays
      if (nextChunk && !this.proxyUnavailable) {
        void this.fetchProxyTtsBlobUrl(nextChunk, role, prosody);
      }

      const chunkKey = this.buildCacheKey(chunkText, role, prosody);
      const cachedBlobUrl = this.mp3BlobCache.get(chunkKey);
      if (cachedBlobUrl) {
        this.playManagedAudio(
          cachedBlobUrl,
          1.0,
          myEpoch,
          fireStart,
          advance,
          () => playChunkDirectTranslate(chunkText, isFirstChunk, advance),
          resolvedVoice.volume,
          true
        );
        return;
      }

      if (this.proxyUnavailable) {
        playChunkDirectTranslate(chunkText, isFirstChunk, advance);
        return;
      }

      void this.fetchProxyTtsBlobUrl(chunkText, role, prosody).then((blobUrl) => {
        if (myEpoch !== this.speechEpoch) return;
        if (blobUrl) {
          this.playManagedAudio(
            blobUrl,
            1.0,
            myEpoch,
            fireStart,
            advance,
            () => playChunkDirectTranslate(chunkText, isFirstChunk, advance),
            resolvedVoice.volume,
            true
          );
        } else {
          playChunkDirectTranslate(chunkText, isFirstChunk, advance);
        }
      });
    };

    // 1. Studio-recorded ElevenLabs human MP3 from /voices/ FIRST (.mp3.mp3 then .mp3, volume: 0.85, onended + 300ms)
    if (voiceBaseName) {
      const cachedUrl = this.resolvedVoiceUrlCache.get(voiceBaseName);
      if (cachedUrl === null) {
        startTtsPipeline();
        return;
      }

      const tryUrls = cachedUrl
        ? [cachedUrl]
        : [`/voices/${voiceBaseName}.mp3.mp3`, `/voices/${voiceBaseName}.mp3`];

      const tryUrlAt = (urlIdx: number) => {
        if (myEpoch !== this.speechEpoch) return;
        if (urlIdx >= tryUrls.length) {
          this.resolvedVoiceUrlCache.set(voiceBaseName, null);
          startTtsPipeline();
          return;
        }
        const candidateUrl = tryUrls[urlIdx];
        this.playManagedAudio(
          candidateUrl,
          1.0,
          myEpoch,
          () => {
            this.resolvedVoiceUrlCache.set(voiceBaseName, candidateUrl);
            fireStart();
          },
          () => fireFinish(pauseMs),
          () => tryUrlAt(urlIdx + 1),
          voiceVolume,
          true,
          true
        );
      };

      tryUrlAt(0);
      return;
    }

    if (voiceFile) {
      this.playManagedAudio(
        voiceFile,
        1.0,
        myEpoch,
        fireStart,
        () => fireFinish(pauseMs),
        () => startTtsPipeline(),
        voiceVolume,
        true,
        true
      );
      return;
    }

    startTtsPipeline();
  }

  public speakBengali(
    text: string,
    role: VoiceRole = 'adult',
    _interrupt: boolean = true,
    optionalMp3Slot?: CustomAudioSlotId,
    onDone?: () => void,
    prosody?: VoiceProsody
  ) {
    this.speakDialogue(text, undefined, onDone, {
      role,
      slot: optionalMp3Slot,
      prosody,
    });
  }

  public playSoundTest() {
    this.unlockAudio();
    this.setMuted(false);
    this.playCoinClink(2);
    this.playVoiceFile('game_start_mama', {
      volume: STUDIO_VOICE_VOLUME,
      pauseMs: 300,
      role: 'mama_cheerful',
      strictMp3Only: true,
    });
  }

  public playSirenTest() {
    this.unlockAudio();
    this.setMuted(false);
    this.playPoliceSirenAndWhistle();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      const master = this.ctx.createGain();
      master.gain.value = this.muted ? 0 : 1.0;
      master.connect(compressor);
      compressor.connect(this.ctx.destination);
      this.masterGain = master;
    }
    return this.ctx;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const ctx = this.ensureContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx;
  }

  private getOutputNode(ctx: AudioContext): AudioNode {
    return this.masterGain || ctx.destination;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const bufferSize = ctx.sampleRate * 1.2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak: number = 0.24,
    delay: number = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTap() {
    this.unlockAudio();
    this.playTone(540, 0.08, 'triangle', 0.26, 0, 820);
  }

  public playCartoonBoingShock() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.48);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(45, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.45, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.54);
    lfo.stop(now + 0.54);

    this.playTone(960, 0.09, 'triangle', 0.28, 0.14, 620);
  }

  public playTeaPour() {
    if (this.playCustomSlot('tea_pour')) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(1750, now + 0.62);
    filter.Q.value = 3.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    noise.start(now);
    noise.stop(now + 0.7);

    // Realistic metallic teaspoon clinking against a cup (clink-clink-clink)
    const clinkOffsets = [0.46, 0.64, 0.82, 1.0];
    clinkOffsets.forEach((delay, idx) => {
      const base = 3080 + (idx % 2) * 140;
      this.playTone(base, 0.13, 'sine', 0.26, delay, base * 0.985);
      this.playTone(base * 1.52, 0.09, 'triangle', 0.16, delay, base * 1.5);
    });
  }

  public playOilSizzle() {
    if (this.playCustomSlot('oil_sizzle')) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2200, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    noise.start(now);
    noise.stop(now + 0.56);
  }

  /**
   * Loud, unmistakable two-tone Bangladeshi Police Siren (650Hz <-> 950Hz alternating sweep for 2.5s at 0.85 gain)
   * followed by a sharp 2800Hz Police Whistle trill!
   */
  public playPoliceSirenAndWhistle() {
    this.unlockAudio();
    if (this.playCustomSlot('police_siren')) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);

    const sirenOsc = ctx.createOscillator();
    const sirenHarmonic = ctx.createOscillator();
    const sirenFilter = ctx.createBiquadFilter();
    const sirenGain = ctx.createGain();

    sirenOsc.type = 'sawtooth';
    sirenHarmonic.type = 'triangle';
    sirenFilter.type = 'lowpass';
    sirenFilter.frequency.setValueAtTime(2400, now);

    const sirenDuration = 2.5;
    const stepDur = 0.25;
    sirenOsc.frequency.setValueAtTime(650, now);
    sirenHarmonic.frequency.setValueAtTime(650 * 1.5, now);

    for (let i = 0; i < 10; i++) {
      const tEnd = now + (i + 1) * stepDur;
      const targetFreq = i % 2 === 0 ? 950 : 650;
      sirenOsc.frequency.linearRampToValueAtTime(targetFreq, tEnd);
      sirenHarmonic.frequency.linearRampToValueAtTime(targetFreq * 1.5, tEnd);
    }

    sirenGain.gain.setValueAtTime(0.001, now);
    sirenGain.gain.linearRampToValueAtTime(0.85, now + 0.04);
    sirenGain.gain.setValueAtTime(0.85, now + sirenDuration - 0.08);
    sirenGain.gain.exponentialRampToValueAtTime(0.001, now + sirenDuration);

    sirenOsc.connect(sirenFilter);
    sirenHarmonic.connect(sirenFilter);
    sirenFilter.connect(sirenGain);
    sirenGain.connect(out);

    sirenOsc.start(now);
    sirenHarmonic.start(now);
    sirenOsc.stop(now + sirenDuration + 0.02);
    sirenHarmonic.stop(now + sirenDuration + 0.02);

    const whistleStart = now + sirenDuration + 0.05;
    const whistleDur = 0.65;
    const whistleOsc = ctx.createOscillator();
    const peaLfo = ctx.createOscillator();
    const peaGain = ctx.createGain();
    const whistleGain = ctx.createGain();

    whistleOsc.type = 'sine';
    whistleOsc.frequency.setValueAtTime(2800, whistleStart);

    peaLfo.type = 'sine';
    peaLfo.frequency.setValueAtTime(34, whistleStart);
    peaGain.gain.setValueAtTime(190, whistleStart);
    peaLfo.connect(peaGain);
    peaGain.connect(whistleOsc.frequency);

    whistleGain.gain.setValueAtTime(0.001, whistleStart);
    whistleGain.gain.linearRampToValueAtTime(0.85, whistleStart + 0.025);
    whistleGain.gain.setValueAtTime(0.85, whistleStart + whistleDur - 0.08);
    whistleGain.gain.exponentialRampToValueAtTime(0.001, whistleStart + whistleDur);

    whistleOsc.connect(whistleGain);
    whistleGain.connect(out);

    whistleOsc.start(whistleStart);
    peaLfo.start(whistleStart);
    whistleOsc.stop(whistleStart + whistleDur + 0.02);
    peaLfo.stop(whistleStart + whistleDur + 0.02);
  }

  /**
   * Tired Chacha Arrival: Deep tired sigh ("উফফ...") via warm breath exhale + weary groan.
   */
  public playTiredSigh() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(680, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.56);
    filter.Q.value = 1.6;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.24, now + 0.08);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(out);
    noise.start(now);
    noise.stop(now + 0.6);

    this.playTone(200, 0.46, 'sine', 0.14, 0.04, 125);
  }

  /**
   * Tired Chacha Served: Warm comical tea slurp + satisfied "আহ!" glow.
   */
  public playTeaSlurp(startDelaySec: number = 0.42) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + startDelaySec;
    const out = this.getOutputNode(ctx);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(980, now);
    filter.frequency.exponentialRampToValueAtTime(2450, now + 0.38);
    filter.Q.value = 3.6;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(28, now);
    lfoGain.gain.setValueAtTime(420, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(now);
    lfo.start(now);
    noise.stop(now + 0.44);
    lfo.stop(now + 0.44);

    // Satisfied warm sigh chime right after the slurp
    this.playTone(440, 0.14, 'sine', 0.18, startDelaySec + 0.36, 587);
  }

  /**
   * School Kid / Disguised Teen Arrival: Sneaky pizzicato tiptoe + playful cartoon boing!
   */
  public playSneakyTiptoeBoing() {
    const notes = [330, 349, 392, 440];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.075, 'triangle', 0.22, idx * 0.095, f * 0.94);
    });
    this.playTone(250, 0.24, 'sine', 0.28, 0.38, 620);
  }

  /**
   * School Kid / Disguised Teen Scolded: Fast comical running-away slide whistle + pitter-patter!
   */
  public playComicalRunAwayWhistle() {
    this.playTone(900, 0.16, 'sine', 0.28, 0.02, 2350);
    this.playTone(2350, 0.38, 'sine', 0.28, 0.17, 340);
    // Rapid cartoon running footsteps
    for (let i = 0; i < 6; i++) {
      this.playTone(190 + (i % 2) * 55, 0.045, 'triangle', 0.2, 0.06 + i * 0.065, 115);
    }
  }

  /**
   * Fatra Gang / Arrogant YouTuber Arrival: Playful vinyl record-scratch + swagger bass!
   */
  public playRecordScratchSwagger() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 4.2;
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.08);
    filter.frequency.exponentialRampToValueAtTime(2150, now + 0.16);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.25);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.36, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(now);
    noise.stop(now + 0.28);

    // Swagger bass pluck
    this.playTone(130, 0.1, 'sawtooth', 0.16, 0.24, 155);
    this.playTone(196, 0.14, 'sawtooth', 0.18, 0.35, 175);
  }

  /**
   * Fatra Gang / Arrogant YouTuber Rejected: Comical buzzer + wah-wah-waaaah fail horn!
   */
  public playBuzzerHornFail() {
    const notes = [
      { t: 0, dur: 0.14, f1: 311, f2: 295 },
      { t: 0.15, dur: 0.14, f1: 293, f2: 277 },
      { t: 0.3, dur: 0.36, f1: 261, f2: 196 },
    ];
    notes.forEach((n) => {
      this.playTone(n.f1, n.dur, 'sawtooth', 0.2, n.t, n.f2);
      this.playTone(n.f1 * 0.5, n.dur, 'triangle', 0.18, n.t, n.f2 * 0.5);
    });
  }

  /**
   * Good Food Blogger: Crisp double camera shutter click ("চিক-চিক!") + happy chime!
   */
  public playCameraShutterChime() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);

    const triggerClick = (offset: number) => {
      const t = now + offset;
      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2800, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.42, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

      noise.connect(hp);
      hp.connect(gain);
      gain.connect(out);
      noise.start(t);
      noise.stop(t + 0.05);

      this.playTone(2200, 0.035, 'triangle', 0.22, offset, 1450);
    };

    triggerClick(0);
    triggerClick(0.14);

    // Sparkling happy chime
    this.playTone(880, 0.14, 'sine', 0.2, 0.24);
    this.playTone(1174.66, 0.18, 'sine', 0.22, 0.32);
    this.playTone(1567.98, 0.26, 'triangle', 0.22, 0.4);
  }

  /**
   * Chadabaz Arrival: Dramatic villain bass sting!
   */
  public playChadabazAlert() {
    this.playTone(110, 0.38, 'sawtooth', 0.28, 0, 82);
    this.playTone(164.8, 0.34, 'sawtooth', 0.22, 0, 123);
    this.playTone(65, 0.48, 'sine', 0.42, 0.02, 44);
    this.playTone(146.8, 0.32, 'sawtooth', 0.24, 0.22, 92);
  }

  public playMischievousSneak() {
    this.playSneakyTiptoeBoing();
  }

  public playGiantSlap() {
    if (this.playCustomSlot('slap')) {
      this.playDizzyBirds(0.32);
      return;
    }
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.18);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    noise.start(now);
    noise.stop(now + 0.27);

    this.playTone(195, 0.18, 'sine', 0.65, 0, 48);
    this.playDizzyBirds(0.22);
  }

  public playDizzyBirds(startDelay: number = 0) {
    const chirps = [
      { t: 0, f1: 1650, f2: 2450 },
      { t: 0.13, f1: 1950, f2: 2750 },
      { t: 0.26, f1: 1550, f2: 2300 },
      { t: 0.39, f1: 2050, f2: 2850 },
      { t: 0.52, f1: 1750, f2: 2550 },
      { t: 0.65, f1: 2100, f2: 2900 },
    ];
    chirps.forEach((c) => {
      this.playTone(c.f1, 0.085, 'sine', 0.25, startDelay + c.t, c.f2);
    });
  }

  public playCoinClink(combo: number = 1) {
    if (this.playCustomSlot('coin_clink')) return;
    const boost = Math.min(combo - 1, 6) * 45;
    this.playTone(1174 + boost, 0.09, 'sine', 0.28, 0);
    this.playTone(1568 + boost, 0.14, 'triangle', 0.3, 0.06);
    this.playTone(2093 + boost, 0.18, 'sine', 0.26, 0.12);
    this.playTone(2637 + boost, 0.22, 'sine', 0.2, 0.18);
  }

  public playWrongOrder() {
    this.playTone(250, 0.15, 'sawtooth', 0.22, 0, 150);
    this.playTone(175, 0.22, 'sawtooth', 0.22, 0.13, 110);
  }

  public playCupShatter() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Ceramic crack + high-pitched porcelain shards clinking
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    noise.start(now);
    noise.stop(now + 0.26);

    const shards = [
      { d: 0.01, f: 2450, dur: 0.12 },
      { d: 0.05, f: 3180, dur: 0.1 },
      { d: 0.09, f: 1980, dur: 0.14 },
      { d: 0.14, f: 2820, dur: 0.11 },
    ];
    shards.forEach((s) => {
      this.playTone(s.f, s.dur, 'triangle', 0.22, s.d, s.f * 0.88);
    });
    this.playTone(185, 0.22, 'sawtooth', 0.2, 0.02, 95);
  }

  public playRankUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.28, 'triangle', 0.24, idx * 0.085);
    });
  }

  public playDayComplete() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this.playTone(freq, 0.24, 'triangle', 0.28, idx * 0.1);
    });
  }

  public playRickshawBell() {
    const ctx = this.getContext();
    if (!ctx) return;
    // Soft distant double *tring-tring*
    this.playTone(2350, 0.14, 'sine', 0.055, 0, 2310);
    this.playTone(3520, 0.1, 'sine', 0.03, 0, 3490);
    this.playTone(2350, 0.16, 'sine', 0.055, 0.16, 2310);
    this.playTone(3520, 0.12, 'sine', 0.03, 0.16, 3490);
  }

  public playNeutralArrivalSfx(personaType?: string) {
    const ctx = this.getContext();
    if (!ctx) return;
    // Soft wooden counter tap / footsteps without spoiling customer intent
    this.playTone(240, 0.055, 'triangle', 0.14, 0, 175);
    this.playTone(290, 0.055, 'triangle', 0.14, 0.09, 205);
    if (personaType === 'neta_chadabaz' || personaType === 'chadabaz') {
      // Crisp heavy boot step + throat clear (keeps bluff vs threat ambiguous!)
      this.playTone(150, 0.08, 'sine', 0.16, 0.16, 95);
      this.playTone(220, 0.11, 'triangle', 0.11, 0.24, 180);
    } else if (personaType === 'viral_food_blogger' || personaType === 'arrogant_youtuber') {
      this.playTone(980, 0.05, 'sine', 0.1, 0.15, 760);
    } else {
      this.playTone(760, 0.09, 'sine', 0.11, 0.17, 880);
    }
  }

  public playRushHourFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.18, 'triangle', 0.26, idx * 0.065);
    });
  }

  public playPlotTwistAlert() {
    this.playTone(392, 0.12, 'sawtooth', 0.24, 0, 370);
    this.playTone(587.3, 0.18, 'sawtooth', 0.24, 0.1, 740);
    for (let i = 0; i < 4; i++) {
      this.playTone(210 + (i % 2) * 50, 0.045, 'triangle', 0.2, 0.22 + i * 0.075, 125);
    }
  }

  public playCatchRunnerSuccess() {
    this.playTone(185, 0.12, 'sine', 0.45, 0, 72);
    this.playTone(587.3, 0.12, 'triangle', 0.25, 0.06);
    this.playTone(880, 0.16, 'triangle', 0.26, 0.14);
    this.playTone(1174.6, 0.22, 'sine', 0.24, 0.22);
  }

  public setRushHourMode(active: boolean) {
    if (this.rushHourMode === active) return;
    this.rushHourMode = active;
    if (this.streetActive && !this.muted) {
      if (active) {
        this.startRushPulseLoop();
      } else {
        this.stopRushPulseLoop();
      }
    } else if (!active) {
      this.stopRushPulseLoop();
    }
  }

  public setStreetAmbience(active: boolean) {
    this.streetActive = active;
    if (!active || this.muted) {
      this.stopStreetAmbienceNodes();
      return;
    }
    this.startStreetAmbienceNodes();
    if (this.rushHourMode) {
      this.startRushPulseLoop();
    }
  }

  private createLoopingPinkNoise(ctx: AudioContext): AudioBuffer {
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const out = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      out[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.03) * 1.4));
    }
    return buf;
  }

  private startRushPulseLoop() {
    if (this.rushPulseTimer || !this.streetActive || !this.rushHourMode || this.muted) return;
    const tick = () => {
      this.rushPulseTimer = null;
      if (!this.streetActive || !this.rushHourMode || this.muted) return;
      const step = this.rushBeatStep % 4;
      this.rushBeatStep += 1;
      // Subtle upbeat street tempo pulse (low dholak thump + crisp hi-tick)
      if (step === 0 || step === 2) {
        this.playTone(step === 0 ? 115 : 138, 0.08, 'sine', 0.075, 0, 70);
      } else {
        this.playTone(460, 0.04, 'triangle', 0.045, 0, 320);
      }
      this.rushPulseTimer = globalThis.setTimeout(tick, 290);
    };
    this.rushPulseTimer = globalThis.setTimeout(tick, 180);
  }

  private stopRushPulseLoop() {
    if (this.rushPulseTimer) {
      globalThis.clearTimeout(this.rushPulseTimer);
      this.rushPulseTimer = null;
    }
  }

  private startStreetAmbienceNodes() {
    const ctx = this.getContext();
    if (!ctx) return;
    if (!this.streetHumSource) {
      const src = ctx.createBufferSource();
      src.buffer = this.createLoopingPinkNoise(ctx);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.032, ctx.currentTime + 0.8);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      src.start(ctx.currentTime);

      this.streetHumSource = src;
      this.streetHumGain = gain;
    }

    if (!this.streetBellTimer) {
      const scheduleNextBell = () => {
        const waitMs = this.rushHourMode
          ? 3200 + Math.random() * 2400
          : 7500 + Math.random() * 6500;
        this.streetBellTimer = globalThis.setTimeout(() => {
          this.streetBellTimer = null;
          if (this.streetActive && !this.muted) {
            this.playRickshawBell();
            scheduleNextBell();
          }
        }, waitMs);
      };
      scheduleNextBell();
    }
  }

  private stopStreetAmbienceNodes() {
    this.stopRushPulseLoop();
    if (this.streetBellTimer) {
      globalThis.clearTimeout(this.streetBellTimer);
      this.streetBellTimer = null;
    }
    if (this.streetHumSource) {
      try {
        this.streetHumSource.stop();
        this.streetHumSource.disconnect();
      } catch {
        // ignore
      }
      this.streetHumSource = null;
    }
    if (this.streetHumGain) {
      try {
        this.streetHumGain.disconnect();
      } catch {
        // ignore
      }
      this.streetHumGain = null;
    }
  }

  private stopAllAmbienceNodes() {
    this.stopStreetAmbienceNodes();
  }
}

export const soundEngine = new ArcadeSoundEngine();
