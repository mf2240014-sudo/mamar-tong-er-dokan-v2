import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Trophy,
  BookOpen,
  Flame,
  Hand,
  Music,
  Timer,
  Star,
} from 'lucide-react';
import {
  ActiveCharacter,
  DecisionButtonDef,
  DecisionOutcome,
  EncounterDef,
  FloatingText,
  FlyingCoin,
  GameState,
  HighScoreEntry,
  JuiceParticle,
  MamaMood,
  Particle,
  PoliceOfficerEntity,
  SlapEffect,
  TrafficVehicle,
  VoiceProsody,
} from './types/game';
import {
  DAILY_LESSONS,
  getRankForRespect,
  pickEndlessEncounter,
} from './data/menu';
import {
  CustomAudioSlotId,
  DialogueSequenceStep,
  VoiceRole,
  soundEngine,
} from './utils/sound';
import {
  addCareerCash,
  clearHighScores,
  getCareerTotalCash,
  getLobbyLevelInfo,
  getSavedPlayerName,
  loadHighScores,
  saveHighScore,
  savePlayerName,
} from './utils/storage';
import {
  SceneRenderResult,
  getPortraitSceneMetrics,
  renderFaceToFaceScene,
} from './utils/canvasRenderer';
import {
  AudioSettingsModal,
  HighScoresModal,
  LegalInfoModal,
  RulesModal,
} from './components/Modals';
import { TongNewspaperCard } from './components/TongNewspaperCard';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { LaunchSplash } from './components/LaunchSplash';
import { LobbyProfileBanner } from './components/LobbyProfileBanner';

const MAX_LIVES = 3;
const ENTER_DURATION_SEC = 0.25;
const DECISION_TIMER_SEC = 5.5;
const REACTION_HOLD_SEC = 1.1;
const EXIT_DURATION_SEC = 0.35;

function getVoiceRole(encounter: EncounterDef): VoiceRole {
  if (encounter.category === 'chadabaz' || encounter.category === 'neta_chadabaz') {
    return 'chadabaz';
  }
  if (encounter.personaType === 'para_uncle') {
    return 'elderly';
  }
  if (
    encounter.category === 'underage_cigarette' ||
    encounter.category === 'disguised_underage' ||
    encounter.personaType === 'school_kid'
  ) {
    return 'kid';
  }
  if (
    encounter.category === 'gully_gang' ||
    encounter.category === 'arrogant_youtuber' ||
    encounter.category === 'viral_food_blogger'
  ) {
    return 'youth_swagger';
  }
  return 'adult';
}

function getInitialMp3Slot(encounter: EncounterDef): CustomAudioSlotId | undefined {
  if (encounter.category === 'chadabaz' || encounter.category === 'neta_chadabaz') {
    return 'chadabaz_threat';
  }
  if (encounter.category === 'underage_cigarette') return 'kid_voice';
  if (
    encounter.category === 'good_customer' ||
    encounter.category === 'viral_food_blogger' ||
    encounter.category === 'corporate_boss' ||
    encounter.category === 'foreign_tourist'
  ) {
    return 'customer_voice';
  }
  return undefined;
}

function getArrivalVoiceBaseName(encounter: EncounterDef): string | undefined {
  if (encounter.arrivalVoiceBaseName) return encounter.arrivalVoiceBaseName;
  if (encounter.id === 'good_student_singara') return 'rafi_singara';
  if (encounter.personaType === 'para_uncle') return 'habib_chacha';
  if (encounter.id === 'good_office_cha') return 'office_worker';
  if (encounter.id === 'adult_cig_office') return 'karim_arrive';
  if (encounter.category === 'underage_cigarette') return 'kid_ask';
  if (encounter.category === 'disguised_underage') return 'disguised_teen_ask';
  if (encounter.category === 'gully_gang') return 'gang_ask';
  if (encounter.category === 'arrogant_youtuber') return 'youtuber_arrogant';
  if (encounter.category === 'chadabaz') return 'chadabaz_threat';
  return undefined;
}

function getDecisionTimeLimit(points: number, encounter?: EncounterDef): number {
  let base = DECISION_TIMER_SEC;
  if (points >= 650) {
    base = 3.4;
  } else if (points >= 420) {
    base = 3.9;
  } else if (points >= 250) {
    base = 4.4;
  } else if (points >= 120) {
    base = 4.9;
  }
  const modifier = encounter?.patienceModifierSec ?? 0;
  return Math.max(2.6, Math.round((base + modifier) * 10) / 10);
}

function shuffleButtonPair(
  pair: [DecisionButtonDef, DecisionButtonDef]
): [DecisionButtonDef, DecisionButtonDef] {
  return Math.random() < 0.5 ? [pair[0], pair[1]] : [pair[1], pair[0]];
}

interface WorldRuntime {
  width: number;
  height: number;
  timeSec: number;
  character: ActiveCharacter | null;
  policeOfficer: PoliceOfficerEntity;
  slapEffect: SlapEffect;
  screenShakeTimer: number;
  mamaShoutText: string | null;
  mamaShoutTimer: number;
  mamaMood: MamaMood;
  moralToastText: string | null;
  moralToastTimer: number;
  particles: Particle[];
  juiceParticles: JuiceParticle[];
  coins: FlyingCoin[];
  floatingTexts: FloatingText[];
  traffic: TrafficVehicle[];
  trafficSpawnTimer: number;
  steamTimer: number;
  dustTrailTimer: number;
  advancePending: boolean;
  reactionAudioDone: boolean;
  chadabazSeq: {
    active: boolean;
    step: 1 | 2 | 3;
    stepElapsed: number;
    stepAudioDone: boolean;
    charRef: ActiveCharacter | null;
  };
}

export default function App() {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerBarRef = useRef<HTMLDivElement | null>(null);

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [playerName, setPlayerName] = useState<string>(() => getSavedPlayerName());
  const [highScores, setHighScores] = useState<HighScoreEntry[]>(() => loadHighScores());
  const [careerTotalCash, setCareerTotalCash] = useState<number>(() => getCareerTotalCash());

  const [lives, setLives] = useState(MAX_LIVES);
  const [totalTaka, setTotalTaka] = useState(0);
  const [respectPoints, setRespectPoints] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [servedTotal, setServedTotal] = useState(0);
  const [encounterIdx, setEncounterIdx] = useState(0);
  const [rankUpBanner, setRankUpBanner] = useState<string | null>(null);

  const [activeButtons, setActiveButtons] = useState<[DecisionButtonDef, DecisionButtonDef] | null>(null);
  const [isChadabazStage, setIsChadabazStage] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(() => soundEngine.isSpeaking());
  const [timerDisplaySec, setTimerDisplaySec] = useState<number>(DECISION_TIMER_SEC);
  const [timerMaxSec, setTimerMaxSec] = useState<number>(DECISION_TIMER_SEC);
  const [timerUrgent, setTimerUrgent] = useState<boolean>(false);

  const [runLessons, setRunLessons] = useState<string[]>([]);
  const [runHighlights, setRunHighlights] = useState({
    slappedChadabaz: false,
    paidChadabaz: false,
    caughtDisguisedKid: false,
    reviewedByGoodBlogger: false,
  });

  const [showHighScores, setShowHighScores] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showAudioModal, setShowAudioModal] = useState(false);
  const [legalModal, setLegalModal] = useState<'about' | 'privacy' | 'terms' | null>(null);
  const [hoveringBubble, setHoveringBubble] = useState(false);

  const gameStateRef = useRef<GameState>('TITLE_MENU');
  const isSpeakingRef = useRef<boolean>(soundEngine.isSpeaking());
  const activeButtonsRef = useRef<[DecisionButtonDef, DecisionButtonDef] | null>(null);

  const livesRef = useRef(MAX_LIVES);
  const encounterIdxRef = useRef(0);
  const lastEncounterIdRef = useRef<string | null>(null);
  const seenEncounterIdsRef = useRef<Set<string>>(new Set());

  const totalTakaRef = useRef(0);
  const respectPointsRef = useRef(0);
  const comboRef = useRef(0);
  const bestComboRef = useRef(0);
  const servedTotalRef = useRef(0);
  const scoreSavedRef = useRef(false);

  const decisionTimeLeftRef = useRef(DECISION_TIMER_SEC);
  const decisionTimeMaxRef = useRef(DECISION_TIMER_SEC);
  const lastTimerDisplayedRef = useRef(DECISION_TIMER_SEC);

  const swipeStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const bubbleHitRef = useRef<SceneRenderResult>({ bubbleRect: null, replayBtnRect: null });

  const worldRef = useRef<WorldRuntime>({
    width: typeof window !== 'undefined' ? Math.min(480, window.innerWidth) : 420,
    height: typeof window !== 'undefined' ? window.innerHeight : 760,
    timeSec: 0,
    character: null,
    policeOfficer: {
      active: false,
      x: 0,
      y: 0,
      targetX: 0,
      phase: 'rushing_in',
      walkPhase: 0,
      shoutTimer: 0,
      shoutVisible: false,
    },
    slapEffect: {
      active: false,
      targetX: 0,
      targetY: 0,
      progress: 0,
      direction: 1,
    },
    screenShakeTimer: 0,
    mamaShoutText: null,
    mamaShoutTimer: 0,
    mamaMood: 'cheerful',
    moralToastText: null,
    moralToastTimer: 0,
    particles: [],
    juiceParticles: [],
    coins: [],
    floatingTexts: [],
    traffic: [
      {
        id: 'init-r-1',
        kind: 'rickshaw',
        x: 180,
        y: 260,
        speed: 55,
        direction: 1,
        colorPrimary: '#EF4444',
        colorAccent: '#FACC15',
        wheelPhase: 0,
      },
    ],
    trafficSpawnTimer: 2.2,
    steamTimer: 0,
    dustTrailTimer: 0,
    advancePending: false,
    reactionAudioDone: true,
    chadabazSeq: {
      active: false,
      step: 1,
      stepElapsed: 0,
      stepAudioDone: false,
      charRef: null,
    },
  });

  useEffect(() => {
    gameStateRef.current = gameState;
    if (gameState === 'PLAYING') {
      soundEngine.setStreetAmbience(true);
    } else {
      soundEngine.setStreetAmbience(false);
    }
  }, [gameState]);

  useEffect(() => {
    activeButtonsRef.current = activeButtons;
  }, [activeButtons]);

  const currentRank = getRankForRespect(respectPoints);
  const lobbyLevelInfo = getLobbyLevelInfo(careerTotalCash);
  const topSavedScore = highScores.length > 0 ? highScores[0].totalTaka : 0;
  const displayBestScore = Math.max(topSavedScore, totalTaka);

  const persistCurrentRun = useCallback(() => {
    if (totalTakaRef.current <= 0 || scoreSavedRef.current) return;
    scoreSavedRef.current = true;
    const rank = getRankForRespect(respectPointsRef.current);
    const updated = saveHighScore({
      playerName: playerName.trim() || 'মামা',
      totalTaka: totalTakaRef.current,
      respectPoints: respectPointsRef.current,
      rankTitle: rank.titleBn,
      dayReached: Math.max(1, Math.ceil((encounterIdxRef.current + 1) / 6)),
      bestCombo: bestComboRef.current,
      servedCount: servedTotalRef.current,
    });
    setHighScores(updated);
    setCareerTotalCash(addCareerCash(totalTakaRef.current));
  }, [playerName]);

  useEffect(() => {
    const onBeforeUnload = () => {
      persistCurrentRun();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [persistCurrentRun]);

  useEffect(() => {
    const unsubscribe = soundEngine.onSpeakingChange((speaking) => {
      isSpeakingRef.current = speaking;
      setIsSpeaking(speaking);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unlockOnGesture = () => {
      soundEngine.unlockAudio();
    };
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
  }, []);

  const addFloatingText = useCallback(
    (x: number, y: number, text: string, color: string, subtext?: string) => {
      worldRef.current.floatingTexts.push({
        id: `${Date.now()}-${Math.random()}`,
        x,
        y,
        text,
        subtext,
        color,
        life: 1.65,
        maxLife: 1.65,
      });
    },
    []
  );

  const spawnFlyingCoins = useCallback((startX: number, startY: number, count: number) => {
    const w = worldRef.current.width;
    const targetX = Math.max(120, w - 76);
    const targetY = 26;
    for (let i = 0; i < count; i++) {
      worldRef.current.coins.push({
        id: `${Date.now()}-${i}-${Math.random()}`,
        startX: startX + (Math.random() - 0.5) * 40,
        startY: startY + (Math.random() - 0.5) * 20,
        targetX,
        targetY,
        progress: -i * 0.08,
      });
    }
  }, []);

  const spawnServeJuice = useCallback((x: number, counterTopY: number) => {
    const list = worldRef.current.juiceParticles;
    // Floating red hearts
    for (let i = 0; i < 8; i++) {
      const life = 0.95 + Math.random() * 0.45;
      list.push({
        kind: 'heart',
        x: x + (Math.random() - 0.5) * 90,
        y: counterTopY - 60 - Math.random() * 65,
        vx: (Math.random() - 0.5) * 44,
        vy: -75 - Math.random() * 55,
        gravity: -18,
        size: 9 + Math.random() * 6,
        rotation: (Math.random() - 0.5) * 0.4,
        vRot: (Math.random() - 0.5) * 1.4,
        life,
        maxLife: life,
        color: i % 2 === 0 ? '#EF4444' : '#F43F5E',
      });
    }
    // Golden steam swirls rising from hot cup/plate
    for (let i = 0; i < 10; i++) {
      const life = 0.9 + Math.random() * 0.45;
      list.push({
        kind: 'golden_steam',
        x: x + 28 + (Math.random() - 0.5) * 34,
        y: counterTopY - 28 - Math.random() * 18,
        vx: (Math.random() - 0.5) * 26,
        vy: -65 - Math.random() * 45,
        gravity: -12,
        size: 11 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 2.5,
        life,
        maxLife: life,
        color: i % 2 === 0 ? '#FACC15' : '#FDE047',
      });
    }
  }, []);

  const spawnScoldPanicJuice = useCallback(
    (x: number, faceY: number, counterTopY: number, isGang: boolean) => {
      const list = worldRef.current.juiceParticles;
      // Comic blue sweat drops flying off their head
      const sweatCount = isGang ? 12 : 9;
      for (let i = 0; i < sweatCount; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const life = 0.75 + Math.random() * 0.35;
        list.push({
          kind: 'sweat_drop',
          x: x + side * (22 + Math.random() * 24),
          y: faceY - 12 + (Math.random() - 0.5) * 22,
          vx: side * (65 + Math.random() * 95),
          vy: -135 - Math.random() * 95,
          gravity: 440,
          size: 7 + Math.random() * 4,
          rotation: side * 0.45,
          vRot: side * 1.6,
          life,
          maxLife: life,
          color: i % 3 === 0 ? '#7DD3FC' : '#38BDF8',
        });
      }
      // Initial comic dust puffs around feet as they flinch to run
      for (let i = 0; i < 7; i++) {
        const life = 0.55 + Math.random() * 0.3;
        list.push({
          kind: 'dust_cloud',
          x: x - 18 - Math.random() * 34,
          y: counterTopY - 6 + (Math.random() - 0.5) * 14,
          vx: -50 - Math.random() * 70,
          vy: -20 - Math.random() * 35,
          gravity: -10,
          size: 10 + Math.random() * 10,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 2,
          life,
          maxLife: life,
          color: '#F1F5F9',
        });
      }
    },
    []
  );

  const spawnChadabazFireworks = useCallback((x: number, faceY: number) => {
    const list = worldRef.current.juiceParticles;
    // Golden coin fireworks bursting upward & outward
    for (let i = 0; i < 16; i++) {
      const angle = -Math.PI * 0.88 + (i / 15) * Math.PI * 0.76 + (Math.random() - 0.5) * 0.14;
      const speed = 180 + Math.random() * 165;
      const life = 1.0 + Math.random() * 0.4;
      list.push({
        kind: 'firework_coin',
        x: x + (Math.random() - 0.5) * 32,
        y: faceY - 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        gravity: 390,
        size: 9 + Math.random() * 4,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() > 0.5 ? 1 : -1) * (6 + Math.random() * 6),
        life,
        maxLife: life,
        color: '#FACC15',
      });
    }
    // Sparkly star burst
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.25;
      const speed = 130 + Math.random() * 150;
      const life = 0.75 + Math.random() * 0.35;
      list.push({
        kind: 'spark_star',
        x,
        y: faceY - 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        gravity: 210,
        size: 7 + Math.random() * 5,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 7,
        life,
        maxLife: life,
        color: i % 2 === 0 ? '#FEF08A' : '#FB923C',
      });
    }
  }, []);

  const resetDecisionTimer = useCallback(
    (encounterNumber: number, customLimit?: number) => {
      const points = totalTakaRef.current + respectPointsRef.current;
      const maxSec = customLimit ?? getDecisionTimeLimit(points, worldRef.current.character?.encounter);
      decisionTimeMaxRef.current = maxSec;
      decisionTimeLeftRef.current = maxSec;
      lastTimerDisplayedRef.current = maxSec;
      setTimerMaxSec(maxSec);
      setTimerDisplaySec(maxSec);
      setTimerUrgent(false);
      if (timerBarRef.current) {
        timerBarRef.current.style.transform = 'scaleX(1)';
      }
      void encounterNumber;
    },
    []
  );

  const triggerGameOver = useCallback(() => {
    worldRef.current.character = null;
    worldRef.current.policeOfficer.active = false;
    worldRef.current.chadabazSeq.active = false;
    worldRef.current.chadabazSeq.charRef = null;
    setActiveButtons(null);
    setIsChadabazStage(false);
    soundEngine.stopSpeech();
    soundEngine.setStreetAmbience(false);
    persistCurrentRun();
    setGameState('GAME_OVER');
    gameStateRef.current = 'GAME_OVER';
    soundEngine.playVoiceFile('game_over_mama', {
      volume: 0.85,
      pauseMs: 400,
      fallbackText:
        'উফফ! আজকা অনেকগুলা ভুল সিদ্ধান্ত নিয়া ফালাইছি—দোকানটা আইজের মতো বন্ধ করন লাগবো!',
      role: 'mama_angry',
    });
  }, [persistCurrentRun]);

  const spawnEncounterAt = useCallback(
    (idx: number) => {
      if (livesRef.current <= 0) {
        triggerGameOver();
        return;
      }

      soundEngine.stopSpeech();

      const w = worldRef.current;
      const points = totalTakaRef.current + respectPointsRef.current;
      const encounter = pickEndlessEncounter(
        idx,
        points,
        seenEncounterIdsRef.current,
        lastEncounterIdRef.current
      );
      lastEncounterIdRef.current = encounter.id;
      seenEncounterIdsRef.current.add(encounter.id);

      encounterIdxRef.current = idx;
      setEncounterIdx(idx);
      setActiveButtons(null);
      setIsChadabazStage(false);
      const timeLimitSec = getDecisionTimeLimit(points, encounter);
      resetDecisionTimer(idx, timeLimitSec);

      w.policeOfficer.active = false;
      w.policeOfficer.shoutVisible = false;
      w.slapEffect.active = false;
      w.mamaShoutText = null;
      w.mamaShoutTimer = 0;
      w.advancePending = false;
      w.reactionAudioDone = true;
      w.chadabazSeq.active = false;
      w.chadabazSeq.charRef = null;

      const char: ActiveCharacter = {
        uid: `${Date.now()}-${idx}`,
        encounter,
        x: -110,
        y: 0,
        targetX: w.width / 2,
        phase: 'walking_in',
        stage: 1,
        walkPhase: 0,
        blinkTimer: 1.8 + Math.random() * 2.2,
        isBlinking: false,
        talkingTimer: 0,
        bubbleVisible: true,
        speechBn: encounter.initialSpeechBn,
        expression:
          encounter.initialExpression ||
          (encounter.category === 'underage_cigarette'
            ? 'nervous'
            : encounter.category === 'chadabaz' || encounter.category === 'neta_chadabaz'
            ? 'evil_smirk'
            : 'neutral'),
        showIdCard: false,
        showFoodProp: null,
        slapRecoil: 0,
        popOutEyes: false,
        scaredRun: false,
        reactionTimer: 0,
        enterElapsed: 0,
        exitElapsed: 0,
        exitStartX: w.width / 2,
        screenTimeSec: 0,
        idleSeed: Math.random() * 100,
        lookVariant: Math.floor(Math.random() * 4),
      };

      w.character = char;

      const role = getVoiceRole(encounter);
      const arrivalVoiceBaseName = getArrivalVoiceBaseName(encounter);

      if (encounter.mamaArrivalBn && encounter.mamaArrivalVoiceBaseName) {
        const steps: DialogueSequenceStep[] = [
          {
            text: char.speechBn,
            onStart: () => {
              if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
              char.speechBn = encounter.initialSpeechBn;
              char.bubbleVisible = true;
              char.talkingTimer = 20;
              w.mamaShoutText = null;
              w.mamaShoutTimer = 0;
            },
            onAudioEnd: () => {
              if (w.character === char) {
                char.talkingTimer = 0;
              }
            },
            options: {
              role,
              slot: getInitialMp3Slot(encounter),
              voiceBaseName: arrivalVoiceBaseName,
              voiceVolume: 0.85,
              prosody: encounter.initialVoice,
              pauseMs: 400,
            },
          },
          {
            text: encounter.mamaArrivalBn,
            onStart: () => {
              if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
              char.talkingTimer = 0;
              w.mamaMood = 'cheerful';
              w.mamaShoutText = encounter.mamaArrivalBn || null;
              w.mamaShoutTimer = 8.0;
            },
            options: {
              role: 'mama_cheerful',
              voiceBaseName: encounter.mamaArrivalVoiceBaseName,
              voiceVolume: 0.85,
              prosody: encounter.mamaCheerfulVoice,
              pauseMs: 400,
            },
          },
        ];
        soundEngine.speakSequence(steps);
      } else {
        soundEngine.speakDialogue(
          char.speechBn,
          () => {
            if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
            char.bubbleVisible = true;
            char.talkingTimer = 18;
          },
          undefined,
          {
            role,
            slot: getInitialMp3Slot(encounter),
            voiceBaseName: arrivalVoiceBaseName,
            voiceVolume: 0.85,
            prosody: encounter.initialVoice,
            pauseMs: 400,
            onAudioEnd: () => {
              if (w.character === char) {
                char.talkingTimer = 0;
              }
            },
          }
        );
      }

      // Prefetch stage 2 & Mama's reaction lines so every tap plays instantaneously
      if (encounter.stage2SpeechBn) {
        soundEngine.prefetchBengali(encounter.stage2SpeechBn, role, encounter.stage2Voice);
      }
      if (encounter.mamaCheerfulBn) {
        soundEngine.prefetchBengali(
          encounter.mamaCheerfulBn,
          'mama_cheerful',
          encounter.mamaCheerfulVoice
        );
      }
      if (encounter.mamaActionShoutBn) {
        soundEngine.prefetchBengali(
          encounter.mamaActionShoutBn,
          'mama_angry',
          encounter.mamaShoutVoice
        );
      }
      if (encounter.mamaAskAgeBn) {
        soundEngine.prefetchBengali(
          encounter.mamaAskAgeBn,
          'mama_cheerful',
          encounter.mamaAskVoice
        );
      }
      if (encounter.category === 'chadabaz') {
        soundEngine.prefetchBengali('অ্যাই চান্দাবাজ! হাত উপরে তোল—চল থানায় চল হিরো!', 'police', {
          rate: '-5%',
          pitch: '-12%',
        });
        soundEngine.prefetchBengali(
          encounter.successReactionBn,
          'chadabaz',
          encounter.successVoice
        );
      }
    },
    [resetDecisionTimer, triggerGameOver]
  );

  const startEndlessGame = useCallback(() => {
    soundEngine.unlockAudio();
    soundEngine.stopSpeech();
    soundEngine.playTap();

    scoreSavedRef.current = false;
    livesRef.current = MAX_LIVES;
    totalTakaRef.current = 0;
    respectPointsRef.current = 0;
    comboRef.current = 0;
    bestComboRef.current = 0;
    servedTotalRef.current = 0;
    lastEncounterIdRef.current = null;
    seenEncounterIdsRef.current = new Set();

    setLives(MAX_LIVES);
    setTotalTaka(0);
    setRespectPoints(0);
    setCombo(0);
    setBestCombo(0);
    setServedTotal(0);
    setRankUpBanner(null);
    setRunLessons([]);
    setRunHighlights({
      slappedChadabaz: false,
      paidChadabaz: false,
      caughtDisguisedKid: false,
      reviewedByGoodBlogger: false,
    });

    const w = worldRef.current;
    w.character = null;
    w.policeOfficer.active = false;
    w.chadabazSeq.active = false;
    w.chadabazSeq.charRef = null;
    w.floatingTexts = [];
    w.coins = [];
    w.juiceParticles = [];
    w.dustTrailTimer = 0;
    w.moralToastText = null;
    w.moralToastTimer = 0;
    w.mamaMood = 'cheerful';
    w.mamaShoutText =
      'বিসমিল্লাহ বইলা দোকান খুললাম! আয় ভাই, গরম গরম দুধ চা আর মচমচে সিঙ্গারা রেডি!';
    w.mamaShoutTimer = 8.0;

    setActiveButtons(null);
    setIsChadabazStage(false);
    setGameState('PLAYING');
    gameStateRef.current = 'PLAYING';
    soundEngine.setStreetAmbience(true);

    // Preload clear 0.90x exclamations for smooth reactions
    soundEngine.prefetchBengali('সেরা!', 'mama_cheerful');
    soundEngine.prefetchBengali('ভাগ!', 'mama_angry');
    soundEngine.prefetchBengali('ফুট!', 'mama_angry');
    soundEngine.prefetchBengali('ঠাস!', 'mama_angry');
    soundEngine.prefetchBengali('হায় হায়!', 'mama_angry');
    soundEngine.prefetchBengali('সময় শ্যাষ!', 'mama_angry');

    soundEngine.playVoiceFile('game_start_mama', {
      volume: 0.85,
      pauseMs: 400,
      fallbackText:
        'বিসমিল্লাহ বইলা দোকান খুললাম! আয় ভাই, গরম গরম দুধ চা আর মচমচে সিঙ্গারা রেডি!',
      role: 'mama_cheerful',
      onFinish: () => {
        if (gameStateRef.current === 'PLAYING') {
          spawnEncounterAt(0);
        }
      },
    });
  }, [spawnEncounterAt]);

  const awardSuccess = useCallback(
    (baseTaka: number, baseRespect: number, label: string, coinX: number, coinY: number) => {
      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      setCombo(nextCombo);

      if (nextCombo > bestComboRef.current) {
        bestComboRef.current = nextCombo;
        setBestCombo(nextCombo);
      }

      const comboBonus = baseTaka > 0 && nextCombo >= 2 ? (nextCombo - 1) * 5 : 0;
      const earnedTaka = baseTaka > 0 ? baseTaka + comboBonus : 0;

      if (earnedTaka > 0) {
        totalTakaRef.current += earnedTaka;
        setTotalTaka(totalTakaRef.current);
      }

      const prevRank = getRankForRespect(respectPointsRef.current);
      respectPointsRef.current += baseRespect;
      setRespectPoints(respectPointsRef.current);
      const nextRank = getRankForRespect(respectPointsRef.current);

      if (nextRank.minRespect > prevRank.minRespect) {
        soundEngine.playRankUp();
        setRankUpBanner(`🎉 র‍্যাঙ্ক আপ! নতুন পদবি: ${nextRank.titleBn}`);
        window.setTimeout(() => {
          setRankUpBanner((curr) =>
            curr?.includes(nextRank.titleBn) ? null : curr
          );
        }, 3600);
      }

      servedTotalRef.current += 1;
      setServedTotal(servedTotalRef.current);

      soundEngine.playCoinClink(nextCombo);
      if (earnedTaka > 0) {
        spawnFlyingCoins(coinX, coinY, Math.min(7, Math.max(3, Math.round(earnedTaka / 20))));
      }
      addFloatingText(
        coinX,
        coinY - 120,
        earnedTaka > 0 ? `+৳${earnedTaka}  ⭐+${baseRespect}` : `⭐+${baseRespect}`,
        '#4ADE80',
        nextCombo >= 2 ? `${label} · 🔥 ${nextCombo}x কম্বো` : label
      );
    },
    [addFloatingText, spawnFlyingCoins]
  );

  const loseLifeAndPenalize = useCallback(
    (takaPenalty: number, reasonLabel: string, x: number, y: number) => {
      comboRef.current = 0;
      setCombo(0);

      const actualLoss = Math.min(totalTakaRef.current, takaPenalty);
      totalTakaRef.current = Math.max(0, totalTakaRef.current - actualLoss);
      setTotalTaka(totalTakaRef.current);

      respectPointsRef.current = Math.max(0, respectPointsRef.current - 25);
      setRespectPoints(respectPointsRef.current);

      const nextLives = Math.max(0, livesRef.current - 1);
      livesRef.current = nextLives;
      setLives(nextLives);

      worldRef.current.screenShakeTimer = 0.45;
      soundEngine.playCupShatter();

      addFloatingText(
        x,
        y - 125,
        `💔 কাপ ভাঙলো!${actualLoss > 0 ? ` (-৳${actualLoss})` : ''}`,
        '#F87171',
        reasonLabel
      );
    },
    [addFloatingText]
  );

  const recordLesson = useCallback((lesson: string) => {
    setRunLessons((prev) => (prev.includes(lesson) ? prev : [...prev, lesson]));
    worldRef.current.moralToastText = lesson;
    worldRef.current.moralToastTimer = 3.2;
  }, []);

  const handleDecision = useCallback(
    (outcome: DecisionOutcome, swipeDir: 1 | -1 = 1) => {
      const w = worldRef.current;
      const char = w.character;
      if (!char || char.phase !== 'interacting' || gameStateRef.current !== 'PLAYING') {
        return;
      }

      soundEngine.stopSpeech();

      const enc = char.encounter;
      const { counterTopY, faceY } = getPortraitSceneMetrics(w.width, w.height);
      const points = totalTakaRef.current + respectPointsRef.current;

      setActiveButtons(null);
      setIsChadabazStage(false);
      char.bubbleVisible = false;
      char.talkingTimer = 0;

      if (outcome === 'ask_age') {
        const isSchoolKid = enc.category === 'underage_cigarette';
        const isDisguisedTeen = enc.category === 'disguised_underage';
        const isKarimOffice = enc.id === 'adult_cig_office';
        const isUnderage = isSchoolKid || isDisguisedTeen;
        const mamaAskLine = enc.mamaAskAgeBn || 'বয়স হইছে? এনআইডি দাও!';
        w.mamaMood = 'angry';
        w.mamaShoutText = mamaAskLine;
        w.mamaShoutTimer = 4.0;

        char.stage = 2;
        char.speechBn = enc.stage2SpeechBn || '';
        char.bubbleVisible = false;
        char.talkingTimer = 0;
        if (isUnderage) {
          char.expression = 'sweating';
        } else {
          char.showIdCard = true;
          char.expression = 'happy';
        }

        resetDecisionTimer(encounterIdxRef.current, getDecisionTimeLimit(points, enc));
        setActiveButtons(enc.stage2Buttons ? shuffleButtonPair(enc.stage2Buttons) : null);

        // Strict sequential: Mama asks -> 0.4s pause -> Customer replies!
        soundEngine.speakSequence([
          {
            text: mamaAskLine,
            onStart: () => {
              if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
              w.mamaMood = 'angry';
              w.mamaShoutText = mamaAskLine;
              w.mamaShoutTimer = 5.0;
              char.talkingTimer = 0;
            },
            options: {
              role: 'mama_cheerful',
              voiceBaseName: isDisguisedTeen
                ? 'mama_check_id'
                : isKarimOffice
                ? 'mama_ask_nid_karim'
                : undefined,
              voiceVolume: 0.85,
              prosody: enc.mamaAskVoice,
              pauseMs: 400,
            },
          },
          {
            text: char.speechBn,
            onStart: () => {
              if (
                w.character !== char ||
                char.phase !== 'interacting' ||
                gameStateRef.current !== 'PLAYING'
              ) {
                return;
              }
              char.bubbleVisible = true;
              char.talkingTimer = 14;
            },
            onAudioEnd: () => {
              if (w.character === char) {
                char.talkingTimer = 0;
              }
            },
            options: {
              role: isUnderage ? 'kid' : 'adult',
              voiceBaseName: isDisguisedTeen
                ? 'disguised_teen_caught'
                : isSchoolKid
                ? 'school_kid_brother'
                : isKarimOffice
                ? 'karim_nid'
                : undefined,
              voiceVolume: 0.85,
              prosody: enc.stage2Voice,
              pauseMs: 400,
            },
          },
        ]);
        return;
      }

      // Single-step Mama reaction helper (waits for onended + 400ms before exiting)
      const beginReactionAndExit = (
        scaredRun: boolean,
        mamaMood: MamaMood,
        shoutBanner: string,
        reactionBubble: string,
        mamaSpeakLine: string,
        mamaProsody: VoiceProsody,
        voiceBaseName?: string,
        speakerRole?: VoiceRole
      ) => {
        char.phase = 'reacting';
        char.reactionTimer = REACTION_HOLD_SEC;
        char.scaredRun = scaredRun;
        char.speechBn = reactionBubble;
        char.bubbleVisible = true;
        char.talkingTimer = 0;
        w.reactionAudioDone = false;

        w.mamaMood = mamaMood;
        w.mamaShoutText = shoutBanner;
        w.mamaShoutTimer = 6.0;

        soundEngine.speakDialogue(
          mamaSpeakLine,
          undefined,
          () => {
            if (w.character === char) {
              w.reactionAudioDone = true;
            }
          },
          {
            role: speakerRole || (mamaMood === 'angry' ? 'mama_angry' : 'mama_cheerful'),
            voiceBaseName,
            voiceVolume: 0.85,
            prosody: mamaProsody,
            pauseMs: 400,
            onAudioEnd: () => {
              if (w.character === char) {
                char.talkingTimer = 0;
              }
            },
          }
        );
      };

      // Handle Political Neta Chadabaz — Right Button: Brave Reject (+Huge Bonus)
      if (outcome === 'brave_reject_neta') {
        setRunHighlights((prev) => ({ ...prev, slappedChadabaz: true }));
        awardSuccess(
          enc.rewardTaka,
          enc.rewardRespect,
          enc.bonusTitleBn || '🔥 নেতা-তাড়ানো মেগা বোনাস!',
          char.x,
          counterTopY
        );
        spawnChadabazFireworks(char.x, faceY);
        spawnScoldPanicJuice(char.x, faceY, counterTopY, false);
        recordLesson(enc.moralLessonBn);

        const mamaBraveLine =
          enc.mamaCheerfulBn ||
          'অ্যাই নেতাগিরি অন্য জায়গায় গিয়া দেখান! সৎ ব্যবসা করি, এক টাকাও চাঁদা দিমু না—এখান থেইকা ফুটেন!';
        char.phase = 'reacting';
        char.reactionTimer = REACTION_HOLD_SEC;
        char.scaredRun = true;
        char.expression = 'sweating';
        char.speechBn = enc.successReactionBn;
        char.bubbleVisible = false;
        char.talkingTimer = 0;
        w.reactionAudioDone = false;

        w.mamaMood = 'angry';
        w.mamaShoutText = mamaBraveLine;
        w.mamaShoutTimer = 8.0;

        soundEngine.speakSequence(
          [
            {
              text: mamaBraveLine,
              onStart: () => {
                if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                w.mamaMood = 'angry';
                w.mamaShoutText = mamaBraveLine;
                w.mamaShoutTimer = 8.0;
                char.talkingTimer = 0;
              },
              options: {
                role: 'mama_angry',
                voiceBaseName: enc.successMamaVoiceBaseName || 'mama_neta_brave',
                voiceVolume: 0.85,
                prosody: enc.mamaCheerfulVoice,
                pauseMs: 400,
              },
            },
            {
              text: enc.successReactionBn,
              onStart: () => {
                if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                char.speechBn = enc.successReactionBn;
                char.expression = 'sweating';
                char.bubbleVisible = true;
                char.talkingTimer = 14;
              },
              onAudioEnd: () => {
                if (w.character === char) {
                  char.talkingTimer = 0;
                }
              },
              options: {
                role: 'chadabaz',
                voiceBaseName: enc.successCustomerVoiceBaseName || 'neta_scared',
                voiceVolume: 0.85,
                prosody: enc.successVoice,
                pauseMs: 400,
              },
            },
          ],
          () => {
            if (w.character === char) {
              w.reactionAudioDone = true;
            }
          }
        );
        return;
      }

      // Handle Political Neta Chadabaz — Left Button: Pay Tea & Chadabaz (Deduct points/cash, NO heart lost)
      if (outcome === 'pay_neta_chadabaz') {
        setRunHighlights((prev) => ({ ...prev, paidChadabaz: true }));
        comboRef.current = 0;
        setCombo(0);

        const cashPenalty = Math.min(totalTakaRef.current, 50);
        totalTakaRef.current = Math.max(0, totalTakaRef.current - cashPenalty);
        setTotalTaka(totalTakaRef.current);

        respectPointsRef.current = Math.max(0, respectPointsRef.current - 30);
        setRespectPoints(respectPointsRef.current);

        addFloatingText(
          char.x,
          counterTopY - 120,
          `${cashPenalty > 0 ? `-৳${cashPenalty}  ` : ''}⭐-30`,
          '#FBBF24',
          'চাঁদা দিলে পয়েন্ট কমে! (লাইফ অক্ষত)'
        );
        recordLesson(enc.moralLessonBn);

        const netaFailLine =
          enc.failReactionBn ||
          'হুম! এই তো বুদ্ধিমানের মতো কাজ করলি—ঠিকমতো ব্যবসা কর!';
        const mamaGiveLine =
          enc.mamaActionShoutBn ||
          'আচ্ছা নেতা ভাই, ঝামেলা কইরেন না—এই নেন গরম চা আর চাঁদার টাকাটা ধরেন!';
        char.phase = 'reacting';
        char.reactionTimer = REACTION_HOLD_SEC;
        char.scaredRun = false;
        char.expression = 'evil_smirk';
        char.showFoodProp = 'tea_cup';
        char.speechBn = netaFailLine;
        char.bubbleVisible = false;
        char.talkingTimer = 0;
        w.reactionAudioDone = false;

        w.mamaMood = 'cheerful';
        w.mamaShoutText = mamaGiveLine;
        w.mamaShoutTimer = 8.0;

        soundEngine.speakSequence(
          [
            {
              text: mamaGiveLine,
              onStart: () => {
                if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                w.mamaMood = 'cheerful';
                w.mamaShoutText = mamaGiveLine;
                w.mamaShoutTimer = 8.0;
                char.talkingTimer = 0;
              },
              options: {
                role: 'mama_cheerful',
                voiceBaseName: enc.failMamaVoiceBaseName || 'mama_neta_give',
                voiceVolume: 0.85,
                prosody: enc.mamaShoutVoice,
                pauseMs: 400,
              },
            },
            {
              text: netaFailLine,
              onStart: () => {
                if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                char.speechBn = netaFailLine;
                char.expression = 'evil_smirk';
                char.bubbleVisible = true;
                char.talkingTimer = 14;
              },
              onAudioEnd: () => {
                if (w.character === char) {
                  char.talkingTimer = 0;
                }
              },
              options: {
                role: 'chadabaz',
                voiceBaseName: enc.failCustomerVoiceBaseName || 'neta_happy',
                voiceVolume: 0.85,
                prosody: enc.failVoice,
                pauseMs: 400,
              },
            },
          ],
          () => {
            if (w.character === char) {
              w.reactionAudioDone = true;
            }
          }
        );
        return;
      }

      if (outcome === 'serve_good' || outcome === 'serve_adult_verified') {
        const isTeaServe =
          enc.id.includes('tea') ||
          enc.id.includes('cha') ||
          enc.id === 'adult_cig_office' ||
          enc.personaType === 'para_uncle' ||
          enc.personaType === 'corporate_boss' ||
          enc.personaType === 'foreign_tourist' ||
          enc.personaType === 'viral_food_blogger';

        const isViralBlogger = enc.category === 'viral_food_blogger';
        if (isViralBlogger) {
          setRunHighlights((prev) => ({ ...prev, reviewedByGoodBlogger: true }));
        }

        const baseTaka = enc.rewardTaka;
        const finalTaka = isViralBlogger ? baseTaka * 2 : baseTaka;
        const finalRespect = isViralBlogger ? enc.rewardRespect * 2 : enc.rewardRespect;
        const badge = isViralBlogger
          ? enc.bonusTitleBn || '🎙️ ২x ভাইরাল ডাবল বোনাস!'
          : enc.bonusTitleBn
          ? enc.bonusTitleBn
          : outcome === 'serve_adult_verified'
          ? '১৮+ যাচাই সঠিক!'
          : 'দারুণ সেবা!';

        awardSuccess(finalTaka, finalRespect, badge, char.x, counterTopY);
        char.expression = 'happy';
        char.showFoodProp = isTeaServe ? 'tea_cup' : 'singara_plate';
        spawnServeJuice(char.x, counterTopY);
        recordLesson(enc.moralLessonBn);
        const mamaCheerful =
          enc.mamaCheerfulBn || 'আরে আয় আয় ভাই, বইসা পড়! কড়া কইরা দুধ চা বানাইতাছি!';

        // New progressive characters (Blogger, Boss, Tourist): Customer happy -> 0.4s -> Mama reply
        if (enc.successCustomerVoiceBaseName && enc.successMamaVoiceBaseName) {
          char.phase = 'reacting';
          char.reactionTimer = REACTION_HOLD_SEC;
          char.scaredRun = false;
          char.speechBn = enc.successReactionBn;
          char.bubbleVisible = true;
          char.talkingTimer = 0;
          w.reactionAudioDone = false;

          w.mamaMood = 'cheerful';
          w.mamaShoutText = null;
          w.mamaShoutTimer = 0;

          soundEngine.speakSequence(
            [
              {
                text: enc.successReactionBn,
                onStart: () => {
                  if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                  char.speechBn = enc.successReactionBn;
                  char.bubbleVisible = true;
                  char.talkingTimer = 16;
                },
                onAudioEnd: () => {
                  if (w.character === char) {
                    char.talkingTimer = 0;
                  }
                },
                options: {
                  role: getVoiceRole(enc),
                  voiceBaseName: enc.successCustomerVoiceBaseName,
                  voiceVolume: 0.85,
                  prosody: enc.successVoice,
                  pauseMs: 400,
                },
              },
              {
                text: mamaCheerful,
                onStart: () => {
                  if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                  char.talkingTimer = 0;
                  w.mamaMood = 'cheerful';
                  w.mamaShoutText = mamaCheerful;
                  w.mamaShoutTimer = 8.0;
                },
                options: {
                  role: 'mama_cheerful',
                  voiceBaseName: enc.successMamaVoiceBaseName,
                  voiceVolume: 0.85,
                  prosody: enc.mamaCheerfulVoice,
                  pauseMs: 400,
                },
              },
            ],
            () => {
              if (w.character === char) {
                w.reactionAudioDone = true;
              }
            }
          );
          return;
        }

        if (enc.id === 'adult_cig_office' && outcome === 'serve_adult_verified') {
          char.phase = 'reacting';
          char.reactionTimer = REACTION_HOLD_SEC;
          char.scaredRun = false;
          char.speechBn = enc.successReactionBn;
          char.bubbleVisible = true;
          char.talkingTimer = 0;
          w.reactionAudioDone = false;

          w.mamaMood = 'cheerful';
          w.mamaShoutText = mamaCheerful;
          w.mamaShoutTimer = 4.0;

          soundEngine.playVoiceFile('karim_happy', {
            volume: 0.85,
            pauseMs: 400,
            fallbackText: enc.successReactionBn,
            role: 'adult',
            prosody: enc.successVoice || {
              rate: '-8%',
              pitch: '-6%',
              rateNum: 0.92,
              pitchNum: 0.94,
              volume: 0.65,
            },
            onStart: () => {
              if (w.character === char && gameStateRef.current === 'PLAYING') {
                char.bubbleVisible = true;
                char.talkingTimer = 10;
              }
            },
            onAudioEnd: () => {
              if (w.character === char) {
                char.talkingTimer = 0;
              }
            },
            onFinish: () => {
              if (w.character === char) {
                w.reactionAudioDone = true;
              }
            },
          });
        } else if (enc.id === 'good_student_singara') {
          char.phase = 'reacting';
          char.reactionTimer = REACTION_HOLD_SEC;
          char.scaredRun = false;
          char.speechBn = enc.successReactionBn;
          char.bubbleVisible = false;
          char.talkingTimer = 0;
          w.reactionAudioDone = false;

          w.mamaMood = 'cheerful';
          w.mamaShoutText = mamaCheerful;
          w.mamaShoutTimer = 8.0;

          soundEngine.speakSequence(
            [
              {
                text: mamaCheerful,
                onStart: () => {
                  if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                  w.mamaMood = 'cheerful';
                  w.mamaShoutText = mamaCheerful;
                  w.mamaShoutTimer = 8.0;
                  char.talkingTimer = 0;
                },
                options: {
                  role: 'mama_cheerful',
                  voiceBaseName: 'mama_give_singara',
                  voiceVolume: 0.85,
                  prosody: enc.mamaCheerfulVoice,
                  pauseMs: 400,
                },
              },
              {
                text: enc.successReactionBn,
                onStart: () => {
                  if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                  char.speechBn = enc.successReactionBn;
                  char.bubbleVisible = true;
                  char.talkingTimer = 10;
                },
                onAudioEnd: () => {
                  if (w.character === char) {
                    char.talkingTimer = 0;
                  }
                },
                options: {
                  role: 'kid',
                  voiceBaseName: 'rafi_happy',
                  voiceVolume: 0.85,
                  prosody: enc.successVoice,
                  pauseMs: 400,
                },
              },
            ],
            () => {
              if (w.character === char) {
                w.reactionAudioDone = true;
              }
            }
          );
        } else if (enc.personaType === 'para_uncle') {
          char.phase = 'reacting';
          char.reactionTimer = REACTION_HOLD_SEC;
          char.scaredRun = false;
          char.speechBn = enc.successReactionBn;
          char.bubbleVisible = false;
          char.talkingTimer = 0;
          w.reactionAudioDone = false;

          w.mamaMood = 'cheerful';
          w.mamaShoutText = mamaCheerful;
          w.mamaShoutTimer = 8.0;

          soundEngine.speakSequence(
            [
              {
                text: mamaCheerful,
                onStart: () => {
                  if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                  w.mamaMood = 'cheerful';
                  w.mamaShoutText = mamaCheerful;
                  w.mamaShoutTimer = 8.0;
                  char.talkingTimer = 0;
                },
                options: {
                  role: 'mama_cheerful',
                  voiceBaseName: 'mama_serve_habib',
                  voiceVolume: 0.85,
                  prosody: enc.mamaCheerfulVoice,
                  pauseMs: 400,
                },
              },
              {
                text: enc.successReactionBn,
                onStart: () => {
                  if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                  char.speechBn = enc.successReactionBn;
                  char.bubbleVisible = true;
                  char.talkingTimer = 10;
                },
                onAudioEnd: () => {
                  if (w.character === char) {
                    char.talkingTimer = 0;
                  }
                },
                options: {
                  role: 'elderly',
                  voiceBaseName: 'habib_happy',
                  voiceVolume: 0.85,
                  prosody: enc.successVoice,
                  pauseMs: 400,
                },
              },
            ],
            () => {
              if (w.character === char) {
                w.reactionAudioDone = true;
              }
            }
          );
        } else if (enc.personaType === 'office_worker') {
          char.phase = 'reacting';
          char.reactionTimer = REACTION_HOLD_SEC;
          char.scaredRun = false;
          char.speechBn = enc.successReactionBn;
          char.bubbleVisible = false;
          char.talkingTimer = 0;
          w.reactionAudioDone = false;

          w.mamaMood = 'cheerful';
          w.mamaShoutText = mamaCheerful;
          w.mamaShoutTimer = 8.0;

          soundEngine.speakSequence(
            [
              {
                text: mamaCheerful,
                onStart: () => {
                  if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                  w.mamaMood = 'cheerful';
                  w.mamaShoutText = mamaCheerful;
                  w.mamaShoutTimer = 8.0;
                  char.talkingTimer = 0;
                },
                options: {
                  role: 'mama_cheerful',
                  voiceBaseName: 'mama_happy',
                  voiceVolume: 0.85,
                  prosody: enc.mamaCheerfulVoice,
                  pauseMs: 400,
                },
              },
              {
                text: enc.successReactionBn,
                onStart: () => {
                  if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                  char.speechBn = enc.successReactionBn;
                  char.bubbleVisible = true;
                  char.talkingTimer = 10;
                },
                onAudioEnd: () => {
                  if (w.character === char) {
                    char.talkingTimer = 0;
                  }
                },
                options: {
                  role: 'adult',
                  voiceBaseName: 'chacha_happy',
                  voiceVolume: 0.85,
                  prosody: enc.successVoice,
                  pauseMs: 400,
                },
              },
            ],
            () => {
              if (w.character === char) {
                w.reactionAudioDone = true;
              }
            }
          );
        } else {
          beginReactionAndExit(
            false,
            'cheerful',
            mamaCheerful,
            enc.successReactionBn,
            mamaCheerful,
            enc.mamaCheerfulVoice || {
              rate: '-8%',
              pitch: '-5%',
              rateNum: 0.92,
              pitchNum: 0.95,
              volume: 0.6,
            },
            'mama_happy',
            'mama_cheerful'
          );
        }
        return;
      }

      if (outcome === 'scold_underage_good') {
        if (enc.category === 'disguised_underage') {
          setRunHighlights((prev) => ({ ...prev, caughtDisguisedKid: true }));
        }
        char.expression = 'crying';
        char.popOutEyes = true;
        awardSuccess(
          enc.rewardTaka,
          enc.rewardRespect,
          enc.category === 'disguised_underage' ? 'ছদ্মবেশী ধরা বোনাস!' : 'ভালো মানুষ বোনাস!',
          char.x,
          counterTopY
        );
        spawnScoldPanicJuice(char.x, faceY, counterTopY, false);
        recordLesson(enc.moralLessonBn);
        const mamaShout =
          enc.mamaActionShoutBn ||
          'অ্যাই পিচ্চি! মুখ দিয়া ফিডারের গন্ধ যায় নাই, ভাগ এখান থেইকা!';

        char.phase = 'reacting';
        char.reactionTimer = REACTION_HOLD_SEC;
        char.scaredRun = false;
        char.speechBn = enc.successReactionBn;
        char.bubbleVisible = false;
        char.talkingTimer = 0;
        w.reactionAudioDone = false;

        w.mamaMood = 'angry';
        w.mamaShoutText = mamaShout;
        w.mamaShoutTimer = 8.0;

        // Step 1: Mama scolds -> 0.4s pause -> Step 2: Kid runs away scared!
        soundEngine.speakSequence(
          [
            {
              text: mamaShout,
              onStart: () => {
                if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                w.mamaMood = 'angry';
                w.mamaShoutText = mamaShout;
                w.mamaShoutTimer = 8.0;
                char.talkingTimer = 0;
              },
              options: {
                role: 'mama_angry',
                voiceBaseName:
                  enc.category === 'underage_cigarette' ? 'mama_scold_brother' : 'mama_scold_kid',
                voiceVolume: 0.85,
                prosody: enc.mamaShoutVoice,
                pauseMs: 400,
              },
            },
            {
              text: enc.successReactionBn,
              onStart: () => {
                if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                char.scaredRun = true;
                char.expression = 'crying';
                char.popOutEyes = true;
                char.speechBn = enc.successReactionBn;
                char.bubbleVisible = true;
                char.talkingTimer = 10;
                spawnScoldPanicJuice(char.x, faceY, counterTopY, false);
              },
              onAudioEnd: () => {
                if (w.character === char) {
                  char.talkingTimer = 0;
                }
              },
              options: {
                role: 'kid',
                voiceBaseName: 'kid_scared',
                voiceVolume: 0.85,
                prosody: enc.successVoice,
                pauseMs: 400,
              },
            },
          ],
          () => {
            if (w.character === char) {
              w.reactionAudioDone = true;
            }
          }
        );
        return;
      }

      if (outcome === 'reject_baki_good') {
        char.expression = 'sweating';
        awardSuccess(
          enc.rewardTaka,
          enc.rewardRespect,
          enc.category === 'arrogant_youtuber' ? 'ফাও-খোর বিদায়!' : 'বাকি ঠেকানো বোনাস!',
          char.x,
          counterTopY
        );
        spawnScoldPanicJuice(char.x, faceY, counterTopY, enc.category === 'gully_gang');
        recordLesson(enc.moralLessonBn);
        const mamaShout =
          enc.mamaActionShoutBn ||
          'কাম-কাজ নাই, খালি ফাও খাওয়ার ধান্দা! নগদ ছাড়া চা নাই, ফুট!';
        beginReactionAndExit(
          enc.category === 'arrogant_youtuber' || enc.category === 'gully_gang',
          'angry',
          mamaShout,
          enc.successReactionBn,
          mamaShout,
          enc.mamaShoutVoice || {
            rate: '-2%',
            pitch: '-22%',
            rateNum: 0.98,
            pitchNum: 0.78,
            volume: 0.85,
          },
          enc.category === 'gully_gang' ? 'mama_reject_gang' : 'mama_reject_youtuber',
          'mama_angry'
        );
        return;
      }

      if (outcome === 'slap_and_call_999') {
        setRunHighlights((prev) => ({ ...prev, slappedChadabaz: true }));
        w.slapEffect = {
          active: true,
          targetX: char.x,
          targetY: faceY,
          progress: 0,
          direction: swipeDir,
        };
        soundEngine.playGiantSlap();
        w.screenShakeTimer = 0.85;
        char.slapRecoil = swipeDir;
        char.expression = 'dizzy';
        char.popOutEyes = true;
        char.phase = 'reacting';
        char.reactionTimer = REACTION_HOLD_SEC;
        char.scaredRun = true;
        char.bubbleVisible = false;
        char.talkingTimer = 0;

        w.policeOfficer.active = false;
        w.policeOfficer.shoutVisible = false;

        const mamaShout =
          enc.mamaActionShoutBn ||
          'চান্দাবাজি করস?! এই নে ঠাস—অহনই ৯৯৯-এ কল দিতাছি!';
        w.mamaMood = 'angry';
        w.mamaShoutText = mamaShout;
        w.mamaShoutTimer = 8.0;

        const seq = w.chadabazSeq;
        seq.active = true;
        seq.step = 1;
        seq.stepElapsed = 0;
        seq.stepAudioDone = false;
        seq.charRef = char;

        soundEngine.speakDialogue(
          mamaShout,
          undefined,
          () => {
            if (w.chadabazSeq.active && w.chadabazSeq.step === 1) {
              w.chadabazSeq.stepAudioDone = true;
            }
          },
          {
            role: 'mama_angry',
            voiceBaseName: 'mama_slap_chadabaz',
            voiceVolume: 0.85,
            prosody: enc.mamaShoutVoice || {
              rate: '-2%',
              pitch: '-22%',
              rateNum: 0.98,
              pitchNum: 0.78,
              volume: 0.85,
            },
            pauseMs: 400,
          }
        );
        return;
      }

      // Negative / mistake outcomes -> BREAK 1 HEART LIFE (💔) + REACTION HOLD
      let wrongVoiceBaseName: string | undefined;
      let wrongMamaLine = 'হায় হায়! ভুল কইরা ফালাইলাম!';
      if (outcome === 'refuse_good') {
        loseLifeAndPenalize(15, 'ভালো খদ্দের ফিরায়া দিছো!', char.x, counterTopY);
        char.expression = 'angry';
        wrongVoiceBaseName = enc.failMamaVoiceBaseName || 'mama_wrong_good';
        wrongMamaLine =
          enc.mamaFailShoutBn ||
          'আরে ইশ! লক্ষ্মী কাস্টমারটারে ভুল কইরা ফিরায়া দিলাম রে—আজকা কপালে শনি আছে!';
      } else if (outcome === 'sell_underage_bad') {
        loseLifeAndPenalize(
          30,
          enc.category === 'disguised_underage'
            ? 'ছদ্মবেশী পিচ্চিকে সিগারেট দিয়া দিছো!'
            : 'অপ্রাপ্তবয়স্ককে সিগারেট দিয়া দিছো!',
          char.x,
          counterTopY
        );
        char.expression = 'happy';
        wrongVoiceBaseName = 'mama_wrong_kid';
        wrongMamaLine =
          'হায় হায়! এ আমি কী করলাম রে—ছোট পোলাপাইনের হাতে সিগারেট তুইলা দিলাম! আমার তো ইজ্জত শেষ!';
      } else if (outcome === 'sell_adult_unverified') {
        loseLifeAndPenalize(20, 'আইডি যাচাই না কইরাই সিগারেট!', char.x, counterTopY);
        char.expression = 'nervous';
      } else if (outcome === 'refuse_adult_verified') {
        loseLifeAndPenalize(20, 'এনআইডি দেখানোর পরও ফিরায়া দিছো!', char.x, counterTopY);
        recordLesson(enc.moralLessonBn);
        const karimAngryLine =
          'আরে ভাই, এনআইডি দেখানোর পরও দিলা না?! আজব দোকানদার তো!';
        char.phase = 'reacting';
        char.reactionTimer = REACTION_HOLD_SEC;
        char.scaredRun = true;
        char.expression = 'angry';
        char.speechBn = karimAngryLine;
        char.bubbleVisible = true;
        char.talkingTimer = 0;
        w.reactionAudioDone = false;

        w.mamaMood = 'angry';
        w.mamaShoutText = 'হায় হায়! এনআইডি দেখার পরও কাস্টমার ফিরায়া দিলাম!';
        w.mamaShoutTimer = 4.0;

        soundEngine.playVoiceFile('karim_angry', {
          volume: 0.85,
          pauseMs: 400,
          fallbackText: karimAngryLine,
          role: 'adult',
          prosody: enc.failVoice,
          onStart: () => {
            if (w.character === char && gameStateRef.current === 'PLAYING') {
              char.bubbleVisible = true;
              char.talkingTimer = 10;
            }
          },
          onAudioEnd: () => {
            if (w.character === char) {
              char.talkingTimer = 0;
            }
          },
          onFinish: () => {
            if (w.character === char) {
              w.reactionAudioDone = true;
            }
          },
        });
        return;
      } else if (outcome === 'give_baki_bad') {
        loseLifeAndPenalize(
          60,
          enc.category === 'arrogant_youtuber'
            ? 'ফাও ইউটিউবার ফ্রি খাইয়া ভাগছে!'
            : 'ফাতরা গ্যাং ফ্রি খাইয়া ভাগছে!',
          char.x,
          counterTopY
        );
        char.expression = 'happy';
        wrongVoiceBaseName = 'mama_wrong_freebie';
        wrongMamaLine =
          'ধুর ছাই! ফাও খাওয়ার দলগুলারে চা দিয়া আজকাও লস খাইলাম—পকেট পুরাই ফাঁকা!';
      } else if (outcome === 'pay_chadabaz_bad') {
        setRunHighlights((prev) => ({ ...prev, paidChadabaz: true }));
        loseLifeAndPenalize(100, 'চাঁদাবাজকে ভয়ে টেকা দিয়া দিছো!', char.x, counterTopY);
        char.expression = 'evil_smirk';
        wrongVoiceBaseName = 'mama_wrong_chadabaz';
        wrongMamaLine =
          'ওরে মা গো! সারা দিনের ইনকামের পাঁচশ টেকা চান্দাবাজটারে দিয়া দিলাম রে—হায় হায়!';
      }

      recordLesson(enc.moralLessonBn);

      if (outcome === 'refuse_good') {
        // New progressive characters (Blogger, Boss, Tourist): Customer angry -> 0.4s -> Mama regret
        if (enc.failCustomerVoiceBaseName && enc.failMamaVoiceBaseName) {
          const customerFailLine =
            enc.failReactionBn || 'আজব ব্যবহার তো! আর আসমু না!';
          char.phase = 'reacting';
          char.reactionTimer = REACTION_HOLD_SEC;
          char.scaredRun = true;
          char.expression = 'angry';
          char.speechBn = customerFailLine;
          char.bubbleVisible = true;
          char.talkingTimer = 0;
          w.reactionAudioDone = false;

          w.mamaMood = 'angry';
          w.mamaShoutText = null;
          w.mamaShoutTimer = 0;

          soundEngine.speakSequence(
            [
              {
                text: customerFailLine,
                onStart: () => {
                  if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                  char.speechBn = customerFailLine;
                  char.bubbleVisible = true;
                  char.talkingTimer = 16;
                },
                onAudioEnd: () => {
                  if (w.character === char) {
                    char.talkingTimer = 0;
                  }
                },
                options: {
                  role: getVoiceRole(enc),
                  voiceBaseName: enc.failCustomerVoiceBaseName,
                  voiceVolume: 0.85,
                  prosody: enc.failVoice,
                  pauseMs: 400,
                },
              },
              {
                text: wrongMamaLine,
                onStart: () => {
                  if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                  char.talkingTimer = 0;
                  w.mamaMood = 'angry';
                  w.mamaShoutText = wrongMamaLine;
                  w.mamaShoutTimer = 8.0;
                },
                options: {
                  role: 'mama_angry',
                  voiceBaseName: enc.failMamaVoiceBaseName,
                  voiceVolume: 0.85,
                  prosody: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
                  pauseMs: 400,
                },
              },
            ],
            () => {
              if (w.character === char) {
                w.reactionAudioDone = true;
              }
            }
          );
          return;
        }

        if (enc.id === 'good_student_singara') {
          const rafiSadLine = 'দুরু মামা, আমার লেট হইয়া গেল!';
          char.phase = 'reacting';
          char.reactionTimer = REACTION_HOLD_SEC;
          char.scaredRun = false;
          char.expression = 'puppy_eyes';
          char.speechBn = rafiSadLine;
          char.bubbleVisible = true;
          char.talkingTimer = 0;
          w.reactionAudioDone = false;

          w.mamaMood = 'angry';
          w.mamaShoutText = 'হায় হায়! ক্ষুধার্ত ছাত্রটারে ফিরায়া দিলাম!';
          w.mamaShoutTimer = 4.0;

          soundEngine.playVoiceFile('rafi_sad', {
            volume: 0.85,
            pauseMs: 400,
            fallbackText: rafiSadLine,
            role: 'kid',
            prosody: enc.failVoice,
            onStart: () => {
              if (w.character === char && gameStateRef.current === 'PLAYING') {
                char.bubbleVisible = true;
                char.talkingTimer = 10;
              }
            },
            onAudioEnd: () => {
              if (w.character === char) {
                char.talkingTimer = 0;
              }
            },
            onFinish: () => {
              if (w.character === char) {
                w.reactionAudioDone = true;
              }
            },
          });
          return;
        }

        if (enc.personaType === 'para_uncle') {
          const habibFuriousLine =
            'এই মিয়া, মুরুব্বির সাথে এই ব্যবহার করলা?! যাও, আর জীবনেও এই দোকানে আসমু না!';
          char.phase = 'reacting';
          char.reactionTimer = REACTION_HOLD_SEC;
          char.scaredRun = true;
          char.expression = 'angry';
          char.speechBn = habibFuriousLine;
          char.bubbleVisible = true;
          char.talkingTimer = 0;
          w.reactionAudioDone = false;

          w.mamaMood = 'angry';
          w.mamaShoutText = 'হায় হায়! মুরুব্বিরে ফিরায়া দিলাম!';
          w.mamaShoutTimer = 4.0;

          soundEngine.playVoiceFile('habib_angry', {
            volume: 0.85,
            pauseMs: 400,
            fallbackText: habibFuriousLine,
            role: 'elderly',
            prosody: enc.failVoice,
            onStart: () => {
              if (w.character === char && gameStateRef.current === 'PLAYING') {
                char.bubbleVisible = true;
                char.talkingTimer = 10;
              }
            },
            onAudioEnd: () => {
              if (w.character === char) {
                char.talkingTimer = 0;
              }
            },
            onFinish: () => {
              if (w.character === char) {
                w.reactionAudioDone = true;
              }
            },
          });
          return;
        }

        const angryCustomerLine =
          'আরে কী আজব দোকানদার রে বাবা! নগদ টেকা দিয়া চা খাইতে আইলাম, আর তাড়ায়া দিলো?! আর কোনোদিন আসমু না!';
        char.phase = 'reacting';
        char.reactionTimer = REACTION_HOLD_SEC;
        char.scaredRun = false;
        char.speechBn = angryCustomerLine;
        char.bubbleVisible = false;
        char.talkingTimer = 0;
        w.reactionAudioDone = false;

        w.mamaMood = 'angry';
        w.mamaShoutText = wrongMamaLine;
        w.mamaShoutTimer = 8.0;

        soundEngine.speakSequence(
          [
            {
              text: wrongMamaLine,
              onStart: () => {
                if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                w.mamaMood = 'angry';
                w.mamaShoutText = wrongMamaLine;
                w.mamaShoutTimer = 8.0;
                char.talkingTimer = 0;
              },
              options: {
                role: 'mama_angry',
                voiceBaseName: 'mama_wrong_good',
                voiceVolume: 0.85,
                prosody: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
                pauseMs: 400,
              },
            },
            {
              text: angryCustomerLine,
              onStart: () => {
                if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
                char.expression = 'angry';
                char.speechBn = angryCustomerLine;
                char.bubbleVisible = true;
                char.talkingTimer = 10;
              },
              onAudioEnd: () => {
                if (w.character === char) {
                  char.talkingTimer = 0;
                }
              },
              options: {
                role: getVoiceRole(enc),
                voiceBaseName: 'good_customer_angry',
                voiceVolume: 0.85,
                prosody: enc.failVoice,
                pauseMs: 400,
              },
            },
          ],
          () => {
            if (w.character === char) {
              w.reactionAudioDone = true;
            }
          }
        );
        return;
      }

      beginReactionAndExit(
        outcome === 'give_baki_bad',
        'angry',
        wrongMamaLine,
        outcome === 'sell_adult_unverified'
          ? 'আইডি ছাড়াই বেচা ঠিক না মামা!'
          : enc.failReactionBn || 'ভুল হইয়া গেল মামা!',
        wrongMamaLine,
        { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
        wrongVoiceBaseName,
        'mama_angry'
      );
    },
    [
      addFloatingText,
      awardSuccess,
      loseLifeAndPenalize,
      recordLesson,
      resetDecisionTimer,
      spawnChadabazFireworks,
      spawnScoldPanicJuice,
      spawnServeJuice,
    ]
  );

  const handleDecisionTimeout = useCallback(() => {
    const w = worldRef.current;
    const char = w.character;
    if (!char || char.phase !== 'interacting' || gameStateRef.current !== 'PLAYING') {
      return;
    }

    const enc = char.encounter;
    const { counterTopY } = getPortraitSceneMetrics(w.width, w.height);
    soundEngine.stopSpeech();
    setActiveButtons(null);
    setIsChadabazStage(false);
    char.expression = 'angry';
    char.phase = 'reacting';
    char.reactionTimer = REACTION_HOLD_SEC;
    char.scaredRun = true;

    loseLifeAndPenalize(
      15,
      `সময় শ্যাষ! (${decisionTimeMaxRef.current.toFixed(1)} সেকেন্ড পার!)`,
      char.x,
      counterTopY
    );
    recordLesson(enc.moralLessonBn);

    if (enc.failCustomerVoiceBaseName && enc.failMamaVoiceBaseName && enc.id !== 'neta_chadabaz_new') {
      const customerTimeoutLine = enc.failReactionBn || 'সময় শ্যাষ, আমি গেলাম!';
      const mamaRegret = enc.mamaFailShoutBn || 'সময় শ্যাষ! কাস্টমার চইলা গেল!';
      char.speechBn = customerTimeoutLine;
      char.bubbleVisible = true;
      char.talkingTimer = 0;
      w.mamaMood = 'angry';
      w.mamaShoutText = null;
      w.mamaShoutTimer = 0;
      w.reactionAudioDone = false;

      soundEngine.speakSequence(
        [
          {
            text: customerTimeoutLine,
            onStart: () => {
              if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
              char.speechBn = customerTimeoutLine;
              char.bubbleVisible = true;
              char.talkingTimer = 16;
            },
            onAudioEnd: () => {
              if (w.character === char) {
                char.talkingTimer = 0;
              }
            },
            options: {
              role: getVoiceRole(enc),
              voiceBaseName: enc.failCustomerVoiceBaseName,
              voiceVolume: 0.85,
              prosody: enc.failVoice,
              pauseMs: 400,
            },
          },
          {
            text: mamaRegret,
            onStart: () => {
              if (w.character !== char || gameStateRef.current !== 'PLAYING') return;
              char.talkingTimer = 0;
              w.mamaMood = 'angry';
              w.mamaShoutText = mamaRegret;
              w.mamaShoutTimer = 8.0;
            },
            options: {
              role: 'mama_angry',
              voiceBaseName: enc.failMamaVoiceBaseName,
              voiceVolume: 0.85,
              prosody: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
              pauseMs: 400,
            },
          },
        ],
        () => {
          if (w.character === char) {
            w.reactionAudioDone = true;
          }
        }
      );
      return;
    }

    char.speechBn = 'সময় শ্যাষ, আমি গেলাম!';
    char.bubbleVisible = true;
    char.talkingTimer = 0;
    w.mamaMood = 'angry';
    w.mamaShoutText = 'সময় শ্যাষ!';
    w.mamaShoutTimer = 1.6;
    w.reactionAudioDone = false;

    soundEngine.speakDialogue(
      'সময় শ্যাষ!',
      undefined,
      () => {
        if (w.character === char) {
          w.reactionAudioDone = true;
        }
      },
      {
        role: 'mama_angry',
        prosody: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
        pauseMs: 400,
      }
    );
  }, [loseLifeAndPenalize, recordLesson]);

  // Canvas resize + high-DPI scaling (scoped to centered portrait frame)
  useEffect(() => {
    const syncSize = () => {
      const canvas = canvasRef.current;
      const frame = frameRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = frame ? frame.clientWidth : Math.min(480, window.innerWidth);
      const height = frame ? frame.clientHeight : window.innerHeight;
      if (width <= 0 || height <= 0) return;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      worldRef.current.width = width;
      worldRef.current.height = height;
      if (worldRef.current.character && worldRef.current.character.phase === 'interacting') {
        worldRef.current.character.x = width / 2;
        worldRef.current.character.targetX = width / 2;
      } else if (worldRef.current.character) {
        worldRef.current.character.targetX = width / 2;
      }
    };
    syncSize();
    const ro =
      typeof ResizeObserver !== 'undefined' && frameRef.current
        ? new ResizeObserver(() => syncSize())
        : null;
    if (ro && frameRef.current) {
      ro.observe(frameRef.current);
    }
    window.addEventListener('resize', syncSize);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncSize);
    };
  }, []);

  // Main 60fps Canvas Loop + Decision Countdown Timer
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const w = worldRef.current;
      const state = gameStateRef.current;
      const activeSim = state === 'PLAYING' || state === 'TITLE_MENU';

      if (activeSim) {
        w.timeSec += dt;

        // Traffic
        const sceneMetrics = getPortraitSceneMetrics(w.width, w.height);
        const { roadY, sidewalkY, counterTopY } = sceneMetrics;
        w.trafficSpawnTimer -= dt;
        if (w.trafficSpawnTimer <= 0 && w.traffic.length < 3) {
          w.trafficSpawnTimer = 3.2 + Math.random() * 2.5;
          const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
          const colors = [
            ['#EF4444', '#FACC15'],
            ['#10B981', '#FDE047'],
            ['#0284C7', '#F97316'],
          ];
          const c = colors[Math.floor(Math.random() * colors.length)];
          w.traffic.push({
            id: `${Date.now()}-${Math.random()}`,
            kind: Math.random() > 0.3 ? 'rickshaw' : 'cng',
            x: dir === 1 ? -60 : w.width + 60,
            y: roadY + (sidewalkY - roadY) * (dir === 1 ? 0.8 : 0.48),
            speed: 55 + Math.random() * 45,
            direction: dir,
            colorPrimary: c[0],
            colorAccent: c[1],
            wheelPhase: 0,
          });
        }

        w.traffic = w.traffic.filter((v) => {
          v.x += v.speed * v.direction * dt;
          v.wheelPhase += dt * 10;
          return v.x > -100 && v.x < w.width + 100;
        });

        // Kettle Steam Particles
        w.steamTimer -= dt;
        if (w.steamTimer <= 0) {
          w.steamTimer = 0.18;
          const kx = Math.max(46, w.width * 0.14);
          w.particles.push({
            x: kx + (Math.random() - 0.5) * 14,
            y: counterTopY + 2,
            vx: (Math.random() - 0.5) * 12,
            vy: -28 - Math.random() * 18,
            size: 4 + Math.random() * 5,
            alpha: 0.45,
            life: 1.1,
            maxLife: 1.1,
            color: '#F8FAFC',
          });
        }

        w.particles = w.particles.filter((p) => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.size += dt * 4;
          p.life -= dt;
          p.alpha = Math.max(0, (p.life / p.maxLife) * 0.45);
          return p.life > 0;
        });
      }

      if (state === 'PLAYING') {
        if (w.screenShakeTimer > 0) w.screenShakeTimer = Math.max(0, w.screenShakeTimer - dt);
        if (w.mamaShoutTimer > 0) {
          w.mamaShoutTimer -= dt;
          if (w.mamaShoutTimer <= 0) w.mamaShoutText = null;
        }
        if (w.moralToastTimer > 0) {
          w.moralToastTimer -= dt;
          if (w.moralToastTimer <= 0) w.moralToastText = null;
        }

        // Slap effect animation (longer, punchier during Step 1 of Chadabaz arrest)
        if (w.slapEffect.active) {
          w.slapEffect.progress += dt * (w.chadabazSeq.active ? 1.15 : 2.0);
          if (w.slapEffect.progress >= 1) {
            w.slapEffect.active = false;
          }
        }

        // Police Officer animation
        const officer = w.policeOfficer;
        if (officer.active) {
          if (officer.shoutTimer > 0) officer.shoutTimer -= dt;
          if (officer.phase === 'rushing_in') {
            officer.walkPhase += dt * 18;
            officer.x -= 520 * dt;
            if (officer.x <= officer.targetX) {
              officer.x = officer.targetX;
              officer.phase = 'arresting';
            }
          } else if (officer.phase === 'escorting_out') {
            officer.walkPhase += dt * 22;
          }
        }

        // Active Character state machine
        const char = w.character;
        if (char) {
          if (char.phase === 'walking_in' || char.phase === 'interacting') {
            char.screenTimeSec += dt;
          }
          if (char.slapRecoil !== 0) {
            char.slapRecoil *= Math.pow(0.05, dt);
            if (Math.abs(char.slapRecoil) < 0.02) char.slapRecoil = 0;
          }
          if (char.talkingTimer > 0) char.talkingTimer = Math.max(0, char.talkingTimer - dt);

          char.blinkTimer -= dt;
          if (char.blinkTimer <= 0) {
            if (char.isBlinking) {
              char.isBlinking = false;
              char.blinkTimer = 2.4 + Math.random() * 2.5;
            } else {
              char.isBlinking = true;
              char.blinkTimer = 0.13;
            }
          }

          if (char.phase === 'walking_in') {
            char.enterElapsed += dt;
            const p = Math.min(1, char.enterElapsed / ENTER_DURATION_SEC);
            const eased = 1 - Math.pow(1 - p, 2);
            char.x = -110 + (char.targetX + 110) * eased;
            char.walkPhase += dt * 20;

            if (p >= 1) {
              char.x = char.targetX;
              char.phase = 'interacting';
              char.bubbleVisible = true;
              const points = totalTakaRef.current + respectPointsRef.current;
              resetDecisionTimer(
                encounterIdxRef.current,
                getDecisionTimeLimit(points, char.encounter)
              );
              setActiveButtons(
                char.encounter.fixedButtonOrder
                  ? char.encounter.stage1Buttons
                  : shuffleButtonPair(char.encounter.stage1Buttons)
              );
              setIsChadabazStage(char.encounter.category === 'chadabaz');
            }
          } else if (char.phase === 'interacting') {
            // Do NOT start the decision countdown timer until the active speech completes!
            if (activeButtonsRef.current && !isSpeakingRef.current) {
              decisionTimeLeftRef.current = Math.max(0, decisionTimeLeftRef.current - dt);
              const ratio =
                decisionTimeMaxRef.current > 0
                  ? decisionTimeLeftRef.current / decisionTimeMaxRef.current
                  : 0;
              if (timerBarRef.current) {
                timerBarRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio))})`;
              }
              const roundedTenths = Math.round(decisionTimeLeftRef.current * 10) / 10;
              if (Math.abs(roundedTenths - lastTimerDisplayedRef.current) >= 0.1) {
                lastTimerDisplayedRef.current = roundedTenths;
                setTimerDisplaySec(roundedTenths);
                setTimerUrgent(roundedTenths <= 1.6);
              }
              if (decisionTimeLeftRef.current <= 0) {
                handleDecisionTimeout();
              }
            }
          } else if (char.phase === 'reacting') {
            const seq = w.chadabazSeq;
            if (seq.active && seq.charRef === char) {
              seq.stepElapsed += dt;
              if (seq.step === 1) {
                // Step 1 -> Step 2 after >= 1.5s AND Mama's slap voice finishes (onended + 400ms)
                if (seq.stepElapsed >= 1.5 && (seq.stepAudioDone || seq.stepElapsed >= 12.0)) {
                  seq.step = 2;
                  seq.stepElapsed = 0;
                  seq.stepAudioDone = false;
                  w.slapEffect.active = false;

                  // Step 2 (Police Arrival & Siren — 1.5s to 3.5s)
                  soundEngine.playPoliceSirenAndWhistle();
                  w.policeOfficer = {
                    active: true,
                    x: w.width + 70,
                    y: 0,
                    targetX: Math.min(w.width - 56, char.x + Math.min(76, w.width * 0.21)),
                    phase: 'rushing_in',
                    walkPhase: 0,
                    shoutTimer: 4.5,
                    shoutVisible: true,
                  };

                  soundEngine.speakDialogue(
                    'অ্যাই চান্দাবাজ! হাত উপরে তোল—চল থানায় চল হিরো!',
                    undefined,
                    () => {
                      if (w.chadabazSeq.active && w.chadabazSeq.step === 2) {
                        w.chadabazSeq.stepAudioDone = true;
                      }
                    },
                    {
                      role: 'police',
                      voiceBaseName: 'police_arrest',
                      voiceVolume: 0.85,
                      prosody: {
                        rate: '-5%',
                        pitch: '-12%',
                        rateNum: 0.95,
                        pitchNum: 0.88,
                        volume: 0.75,
                      },
                      pauseMs: 400,
                    }
                  );
                }
              } else if (seq.step === 2) {
                // Step 2 -> Step 3 after >= 2.0s AND Police Officer finishes speaking
                if (seq.stepElapsed >= 2.0 && (seq.stepAudioDone || seq.stepElapsed >= 8.0)) {
                  seq.step = 3;
                  seq.stepElapsed = 0;
                  seq.stepAudioDone = false;

                  // Step 3 (Chadabaz Crying & Apologizing -> chadabaz_cry)
                  char.expression = 'crying';
                  char.popOutEyes = false;
                  char.speechBn =
                    char.encounter.successReactionBn ||
                    'ওরে মা গো... উহুহু... গালটা এক্কেরে ফাইট্টা গেল রে ভাই! মাফ কইরা দাও মামা, আর কোনোদিন আসমু না!';
                  char.bubbleVisible = true;
                  char.talkingTimer = 0;

                  soundEngine.speakDialogue(
                    char.speechBn,
                    () => {
                      if (w.character === char) {
                        char.bubbleVisible = true;
                        char.talkingTimer = 12;
                      }
                    },
                    () => {
                      if (w.character === char) {
                        char.talkingTimer = 0;
                      }
                      if (w.chadabazSeq.active && w.chadabazSeq.step === 3) {
                        w.chadabazSeq.stepAudioDone = true;
                      }
                    },
                    {
                      role: 'chadabaz',
                      voiceBaseName: 'chadabaz_cry',
                      voiceVolume: 0.85,
                      prosody: char.encounter.successVoice || { rate: '-10%', pitch: '+5Hz' },
                      pauseMs: 400,
                      onAudioEnd: () => {
                        if (w.character === char) {
                          char.talkingTimer = 0;
                        }
                      },
                    }
                  );
                }
              } else if (seq.step === 3) {
                // Only after all 3 steps and voices finish (onended + 350ms) -> award +100 Bonus Points & exit!
                if (seq.stepElapsed >= 1.5 && (seq.stepAudioDone || seq.stepElapsed >= 12.0)) {
                  seq.active = false;
                  seq.charRef = null;

                  const { counterTopY, faceY } = getPortraitSceneMetrics(w.width, w.height);

                  awardSuccess(
                    char.encounter.rewardTaka,
                    char.encounter.rewardRespect,
                    'সাহসী নাগরিক বোনাস!',
                    char.x,
                    counterTopY
                  );
                  spawnChadabazFireworks(char.x, faceY);
                  recordLesson(char.encounter.moralLessonBn);

                  w.mamaShoutText = null;
                  w.mamaShoutTimer = 0;
                  char.bubbleVisible = false;
                  char.talkingTimer = 0;
                  char.exitElapsed = 0;
                  char.exitStartX = char.x;
                  char.phase = 'walking_out';
                  if (w.policeOfficer.active) {
                    w.policeOfficer.phase = 'escorting_out';
                  }
                }
              }
            } else {
              char.reactionTimer -= dt;
              // Hold >= 1.1s AND wait for reaction MP3/TTS onended + 350ms so voice acting is never cut off!
              if (
                char.reactionTimer <= 0 &&
                (w.reactionAudioDone || char.reactionTimer <= -14.0)
              ) {
                char.bubbleVisible = false;
                char.talkingTimer = 0;
                char.exitElapsed = 0;
                char.exitStartX = char.x;
                char.phase = 'walking_out';
                if (w.policeOfficer.active) {
                  w.policeOfficer.phase = 'escorting_out';
                }
              }
            }
          } else if (char.phase === 'walking_out') {
            char.exitElapsed += dt;
            const p = Math.min(1, char.exitElapsed / EXIT_DURATION_SEC);
            const exitEndX = w.width + 130;
            char.x = char.exitStartX + (exitEndX - char.exitStartX) * p;
            char.walkPhase += dt * (char.scaredRun ? 28 : 20);
            if (char.scaredRun) {
              w.dustTrailTimer -= dt;
              if (w.dustTrailTimer <= 0) {
                w.dustTrailTimer = 0.055;
                const { counterTopY } = getPortraitSceneMetrics(w.width, w.height);
                const life = 0.48 + Math.random() * 0.25;
                w.juiceParticles.push({
                  kind: 'dust_cloud',
                  x: char.x - 24 - Math.random() * 14,
                  y: counterTopY + 4 - Math.random() * 14,
                  vx: -55 - Math.random() * 60,
                  vy: -18 - Math.random() * 28,
                  gravity: -8,
                  size: 10 + Math.random() * 8,
                  rotation: Math.random() * Math.PI * 2,
                  vRot: (Math.random() - 0.5) * 2.5,
                  life,
                  maxLife: life,
                  color: '#F1F5F9',
                });
              }
            }
            if (w.policeOfficer.active && w.policeOfficer.phase === 'escorting_out') {
              w.policeOfficer.x = char.x + Math.min(72, w.width * 0.2);
              w.policeOfficer.walkPhase += dt * 24;
            }
            if (p >= 1 && !w.advancePending) {
              w.policeOfficer.active = false;
              w.advancePending = true;
              spawnEncounterAt(encounterIdxRef.current + 1);
            }
          }
        }

        // Flying coins, floating text & joyful visual juice particles
        w.coins = w.coins.filter((coin) => {
          coin.progress += dt * 1.9;
          return coin.progress < 1;
        });

        w.floatingTexts = w.floatingTexts.filter((ft) => {
          ft.life -= dt;
          ft.y -= 34 * dt;
          return ft.life > 0;
        });

        w.juiceParticles = w.juiceParticles.filter((jp) => {
          jp.life -= dt;
          jp.vy += jp.gravity * dt;
          jp.x += jp.vx * dt;
          if (jp.kind === 'heart' || jp.kind === 'golden_steam') {
            jp.x += Math.sin(w.timeSec * 7 + jp.rotation) * 26 * dt;
          }
          jp.y += jp.vy * dt;
          jp.rotation += jp.vRot * dt;
          return jp.life > 0;
        });
      }

      // Render canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = canvas.width / Math.max(1, w.width);
          ctx.save();
          ctx.scale(dpr, dpr);
          bubbleHitRef.current = renderFaceToFaceScene(ctx, {
            width: w.width,
            height: w.height,
            timeSec: w.timeSec,
            character: state === 'TITLE_MENU' ? null : w.character,
            policeOfficer: w.policeOfficer,
            slapEffect: w.slapEffect,
            screenShakeTimer: w.screenShakeTimer,
            mamaShoutText: w.mamaShoutText,
            mamaMood: w.mamaMood,
            moralToastText: w.moralToastText,
            particles: w.particles,
            juiceParticles: w.juiceParticles,
            coins: w.coins,
            floatingTexts: w.floatingTexts,
            traffic: w.traffic,
          });
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [
    awardSuccess,
    handleDecisionTimeout,
    recordLesson,
    resetDecisionTimer,
    spawnChadabazFireworks,
    spawnEncounterAt,
  ]);

  const pointInsideRect = (
    x: number,
    y: number,
    r: { x: number; y: number; w: number; h: number } | null
  ) => {
    if (!r) return false;
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  };

  const replayActiveSpeech = () => {
    const char = worldRef.current.character;
    if (
      !char ||
      gameStateRef.current !== 'PLAYING' ||
      char.phase !== 'interacting' ||
      isSpeakingRef.current
    ) {
      return;
    }
    const slot = char.stage === 1 ? getInitialMp3Slot(char.encounter) : undefined;
    const voiceBaseName =
      char.stage === 1
        ? getArrivalVoiceBaseName(char.encounter)
        : char.encounter.category === 'disguised_underage'
        ? 'disguised_teen_caught'
        : char.encounter.category === 'underage_cigarette'
        ? 'school_kid_brother'
        : char.encounter.id === 'adult_cig_office'
        ? 'karim_nid'
        : undefined;
    const prosody =
      char.stage === 2 ? char.encounter.stage2Voice : char.encounter.initialVoice;
    soundEngine.speakDialogue(
      char.speechBn,
      () => {
        if (worldRef.current.character === char && gameStateRef.current === 'PLAYING') {
          char.bubbleVisible = true;
          char.talkingTimer = 30;
        }
      },
      undefined,
      {
        role: getVoiceRole(char.encounter),
        slot,
        voiceBaseName,
        voiceVolume: 0.85,
        prosody,
        pauseMs: 400,
        onAudioEnd: () => {
          if (worldRef.current.character === char) {
            char.talkingTimer = 0;
          }
        },
      }
    );
  };

  const getCanvasLocalPoint = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: clientX, y: clientY };
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'PLAYING') {
      if (hoveringBubble) setHoveringBubble(false);
      return;
    }
    const pt = getCanvasLocalPoint(e.clientX, e.clientY);
    const { bubbleRect, replayBtnRect } = bubbleHitRef.current;
    const over =
      pointInsideRect(pt.x, pt.y, replayBtnRect) ||
      pointInsideRect(pt.x, pt.y, bubbleRect);
    if (over !== hoveringBubble) setHoveringBubble(over);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'PLAYING') return;
    const pt = getCanvasLocalPoint(e.clientX, e.clientY);
    swipeStartRef.current = { x: pt.x, y: pt.y, time: performance.now() };
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!swipeStartRef.current || gameState !== 'PLAYING') {
      swipeStartRef.current = null;
      return;
    }
    const pt = getCanvasLocalPoint(e.clientX, e.clientY);
    const dx = pt.x - swipeStartRef.current.x;
    const dy = pt.y - swipeStartRef.current.y;
    const dt = performance.now() - swipeStartRef.current.time;
    swipeStartRef.current = null;

    if (isChadabazStage && Math.abs(dx) >= 48 && dt < 650) {
      handleDecision('slap_and_call_999', dx >= 0 ? 1 : -1);
      return;
    }

    if (Math.hypot(dx, dy) < 16) {
      const { bubbleRect, replayBtnRect } = bubbleHitRef.current;
      if (
        pointInsideRect(pt.x, pt.y, replayBtnRect) ||
        pointInsideRect(pt.x, pt.y, bubbleRect)
      ) {
        replayActiveSpeech();
      }
    }
  };

  const toggleMute = () => {
    const next = soundEngine.toggleMute();
    setIsMuted(next);
  };

  const handleSoundTest = () => {
    soundEngine.playSoundTest();
    setIsMuted(false);
  };

  const handleSirenTest = () => {
    soundEngine.playSirenTest();
    setIsMuted(false);
  };

  const handleNameChange = (val: string) => {
    setPlayerName(val);
    savePlayerName(val);
  };

  const returnToMenu = () => {
    persistCurrentRun();
    soundEngine.stopSpeech();
    soundEngine.setStreetAmbience(false);
    worldRef.current.character = null;
    worldRef.current.policeOfficer.active = false;
    worldRef.current.chadabazSeq.active = false;
    worldRef.current.chadabazSeq.charRef = null;
    setActiveButtons(null);
    setIsChadabazStage(false);
    setGameState('TITLE_MENU');
  };

  const resumeGame = () => {
    const w = worldRef.current;
    const char = w.character;
    if (w.chadabazSeq.active && !isSpeakingRef.current) {
      w.chadabazSeq.stepAudioDone = true;
    } else if (char && char.phase === 'reacting' && !isSpeakingRef.current && !w.chadabazSeq.active) {
      w.mamaShoutText = null;
      w.mamaShoutTimer = 0;
      if (w.policeOfficer.active) {
        w.policeOfficer.shoutVisible = false;
        w.policeOfficer.phase = 'escorting_out';
      }
      char.talkingTimer = 0;
      char.exitElapsed = 0;
      char.exitStartX = char.x;
      char.phase = 'walking_out';
    } else if (
      char &&
      char.phase === 'interacting' &&
      !activeButtonsRef.current &&
      !isSpeakingRef.current
    ) {
      const enc = char.encounter;
      const isUnderage =
        enc.category === 'underage_cigarette' || enc.category === 'disguised_underage';
      w.mamaShoutText = null;
      w.mamaShoutTimer = 0;
      char.stage = 2;
      char.speechBn = enc.stage2SpeechBn || '';
      char.bubbleVisible = true;
      char.talkingTimer = 0;
      if (isUnderage) {
        char.expression = 'sweating';
      } else {
        char.showIdCard = true;
        char.expression = 'happy';
      }
      resetDecisionTimer(encounterIdxRef.current);
      setActiveButtons(enc.stage2Buttons ? shuffleButtonPair(enc.stage2Buttons) : null);
    }
    setGameState('PLAYING');
  };

  return (
    <div className="relative h-dvh w-screen overflow-hidden select-none bg-[#120d16] text-[#FFFDF7] flex items-center justify-center">
      {/* Wide PC Screen Blurred Backdrop of GTA-Style Artwork */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden hidden sm:block">
        <img
          src="/download (1).jfif"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center scale-110 blur-xl opacity-55"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, rgba(18, 13, 22, 0.35) 0%, rgba(10, 7, 14, 0.88) 75%, rgba(0, 0, 0, 0.96) 100%)',
          }}
        />
      </div>

      {/* Centered Upright Portrait Mobile Game Frame (Full-screen on phone, max-w-[480px] on PC) */}
      <div
        ref={frameRef}
        className="relative w-full max-w-[480px] h-dvh overflow-hidden bg-[#171130] sm:border-x-2 sm:border-amber-500/35 sm:shadow-[0_0_60px_rgba(0,0,0,0.85)] flex flex-col"
      >
        {/* Full-Frame 2.5D Dhaka Tong Dokan Canvas */}
        <canvas
          ref={canvasRef}
          onPointerMove={handleCanvasPointerMove}
          onPointerDown={handleCanvasPointerDown}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={() => {
            swipeStartRef.current = null;
          }}
          className={`absolute inset-0 w-full h-full touch-none block ${
            hoveringBubble ? 'cursor-pointer' : ''
          }`}
        />

        {/* Compact Portrait Top Bar HUD: Profile Badge · Reputation Hearts · Timer/Score · Cash */}
        {gameState !== 'TITLE_MENU' && (
          <header className="absolute top-0 inset-x-0 z-20 flex items-center justify-between gap-1.5 px-2.5 pt-[max(0.45rem,env(safe-area-inset-top))] pb-2 bg-[#171130]/88 backdrop-blur-md border-b border-amber-400/30">
            {/* Left: Profile Badge + Reputation Hearts/Cups + Score */}
            <div className="flex items-center gap-1.5 min-w-0">
              {/* Compact Profile Badge */}
              <div
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-stone-900/90 border border-amber-500/55 shrink-0"
                title={`${playerName} · LV.${lobbyLevelInfo.level}`}
              >
                <span className="text-[10px] font-mono tabular-nums font-bold px-1 py-0.5 rounded bg-amber-400 text-[#1A0F0A] leading-none">
                  LV.{lobbyLevelInfo.level}
                </span>
                <span className="hidden min-[400px]:inline text-[11px] font-bold text-amber-100 truncate max-w-[54px]">
                  {playerName}
                </span>
              </div>

              {/* Reputation Hearts Lives */}
              <div
                className="flex items-center gap-0.5 text-sm tracking-tight shrink-0"
                aria-label={`Lives remaining: ${lives} of ${MAX_LIVES}`}
              >
                {Array.from({ length: MAX_LIVES }).map((_, idx) => (
                  <span
                    key={idx}
                    className={idx < lives ? 'opacity-100 scale-100 transition-transform' : 'opacity-85'}
                  >
                    {idx < lives ? '❤️' : '💔'}
                  </span>
                ))}
              </div>

              {/* Respect / Score */}
              <div className="flex items-center gap-0.5 text-xs font-bold text-amber-200 shrink-0">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                <span className="font-mono tabular-nums">{respectPoints}</span>
              </div>

              {/* Hot Combo Streak */}
              {combo >= 2 && (
                <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-orange-300 shrink-0">
                  <Flame className="w-3 h-3 text-orange-400 fill-orange-400" />
                  <span className="font-mono tabular-nums">{combo}x</span>
                </span>
              )}
            </div>

            {/* Right: Live Timer + Cash + Mute + Pause */}
            <div className="flex items-center gap-1 shrink-0">
              {activeButtons && (
                <div
                  className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-md font-mono tabular-nums font-bold text-[11px] border ${
                    isSpeaking && timerDisplaySec >= timerMaxSec - 0.05
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                      : timerUrgent
                      ? 'bg-red-500/25 border-red-400/70 text-red-200'
                      : 'bg-white/10 border-white/15 text-zinc-100'
                  }`}
                >
                  <Timer className="w-3 h-3" />
                  <span>
                    {isSpeaking && timerDisplaySec >= timerMaxSec - 0.05
                      ? '...'
                      : `${timerDisplaySec.toFixed(1)}`}
                  </span>
                </div>
              )}

              <div className="px-2 py-0.5 rounded-lg bg-emerald-600/95 border border-emerald-300/45 text-white font-mono tabular-nums font-bold text-xs">
                ৳{totalTaka}
              </div>

              <button
                type="button"
                onClick={toggleMute}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-amber-100 transition-colors cursor-pointer"
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-red-300" />
                ) : (
                  <Volume2 className="w-4 h-4 text-emerald-300" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.stopSpeech();
                  if (gameState === 'PAUSED') {
                    resumeGame();
                  } else {
                    setGameState('PAUSED');
                  }
                }}
                className="p-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#1F1915] transition-colors cursor-pointer"
                aria-label={gameState === 'PAUSED' ? 'Resume game' : 'Pause game'}
              >
                {gameState === 'PAUSED' ? (
                  <Play className="w-4 h-4 fill-current" />
                ) : (
                  <Pause className="w-4 h-4 fill-current" />
                )}
              </button>
            </div>
          </header>
        )}

        {/* Live Rank Promotion Toast */}
        {gameState === 'PLAYING' && rankUpBanner && (
          <div className="absolute top-14 inset-x-0 z-20 flex justify-center pointer-events-none px-3">
            <div className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-[#1F1915] border-2 border-[#1A0F0A] shadow-lg font-bold text-xs">
              {rankUpBanner}
            </div>
          </div>
        )}

        {/* Chadabaz Swipe Hint */}
        {gameState === 'PLAYING' && isChadabazStage && activeButtons && (
          <div className="absolute bottom-[142px] inset-x-0 z-20 flex justify-center pointer-events-none px-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-zinc-900/95 border-2 border-amber-400 text-amber-200 text-xs font-bold shadow-lg">
              <Hand className="w-4 h-4 text-amber-300" />
              <span>স্ক্রিনে সোয়াইপ করো অথবা সঠিক বাটন চাপো!</span>
            </div>
          </div>
        )}

        {/* Bottom Thumb Zone: Timer Bar + Large Side-by-Side One-Thumb Action Buttons */}
        {gameState === 'PLAYING' && activeButtons && (
          <div className="absolute bottom-0 inset-x-0 z-20 flex flex-col items-center px-3 pt-2 pb-[max(0.85rem,env(safe-area-inset-bottom))] gap-2 bg-gradient-to-t from-[#120d16]/95 via-[#171130]/75 to-transparent">
            {/* Countdown Timer Progress Bar */}
            <div className="w-full flex items-center gap-2 bg-[#171130]/92 border border-zinc-600/80 rounded-xl px-2.5 py-1 shadow-md">
              <div className="flex items-center gap-1 shrink-0 text-xs font-mono tabular-nums font-bold">
                <Timer
                  className={`w-3.5 h-3.5 ${
                    isSpeaking && timerDisplaySec >= timerMaxSec - 0.05
                      ? 'text-amber-300'
                      : timerUrgent
                      ? 'text-red-400'
                      : 'text-zinc-200'
                  }`}
                />
                <span
                  className={
                    isSpeaking && timerDisplaySec >= timerMaxSec - 0.05
                      ? 'text-amber-200'
                      : timerUrgent
                      ? 'text-red-400'
                      : 'text-zinc-100'
                  }
                >
                  {isSpeaking && timerDisplaySec >= timerMaxSec - 0.05
                    ? 'শুনো...'
                    : `${timerDisplaySec.toFixed(1)}s`}
                </span>
              </div>

              <div className="flex-1 h-2.5 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  ref={timerBarRef}
                  className={`h-full origin-left transition-colors duration-150 ${
                    isSpeaking && timerDisplaySec >= timerMaxSec - 0.05
                      ? 'bg-amber-400/70'
                      : timerUrgent
                      ? 'bg-red-500'
                      : 'bg-amber-400'
                  }`}
                  style={{ transform: 'scaleX(1)' }}
                />
              </div>

              <span className="text-[11px] font-mono tabular-nums text-zinc-400 shrink-0">
                #{encounterIdx + 1}
              </span>
            </div>

            {/* Dual Identical Dark-Grey Thumb-Friendly Action Buttons (NO color hints!) */}
            <div className="grid grid-cols-2 gap-2.5 w-full">
              {activeButtons.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleDecision(btn.id, 1)}
                  className="min-h-[72px] px-3 py-2.5 rounded-2xl bg-zinc-700 hover:bg-zinc-600 border-[3px] border-zinc-500 text-white shadow-[0_5px_0_#18181B] active:translate-y-1 active:shadow-[0_1px_0_#18181B] font-bold text-[15px] leading-snug transition-all cursor-pointer"
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* FREE FIRE-STYLE LAUNCH SPLASH & LOADING SCREEN */}
        {showSplash && (
          <LaunchSplash
            onEnterLobby={() => {
              soundEngine.unlockAudio();
              soundEngine.playTap();
              setShowSplash(false);
            }}
          />
        )}

        {/* UPRIGHT PORTRAIT TITLE / LOBBY SCREEN */}
        {!showSplash && gameState === 'TITLE_MENU' && (
          <div className="absolute inset-0 z-30 overflow-hidden">
            {/* Portrait GTA-style Home Screen Artwork Background + Sleek Dark Gradient Overlay */}
            <img
              src="/splash-portrait.png.jfif"
              alt="মামার টং দোকান আর্টওয়ার্ক"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = '1';
                  img.src = '/download (1).jfif';
                } else {
                  img.style.display = 'none';
                }
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-black/85 pointer-events-none" />

            <div className="relative z-10 h-full w-full flex flex-col items-center justify-between p-3.5 pt-[max(0.85rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] overflow-y-auto">

            {/* Top Lobby Zone: Free Fire Profile Banner + Compact Utility Row */}
            <div className="relative z-10 w-full space-y-2">
              <LobbyProfileBanner
                playerName={playerName}
                onChangeName={handleNameChange}
                careerTotalCash={careerTotalCash}
                bestScore={topSavedScore}
              />

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleSirenTest}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-600/85 hover:bg-blue-500 border border-blue-300/60 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>🚓 সাইরেন টেস্ট</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowAudioModal(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#171130]/85 hover:bg-[#171130] border border-amber-400/40 text-amber-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span>ভয়েস স্টুডিও</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    className="p-2 rounded-xl bg-[#171130]/85 hover:bg-[#171130] border border-amber-400/40 text-amber-200 transition-colors cursor-pointer"
                    aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Center Start Action Card */}
            <div className="relative z-10 w-full bg-[#FFFDF7]/95 backdrop-blur-sm text-[#1F1915] border-[3px] border-[#1A0F0A] rounded-3xl shadow-[0_12px_32px_rgba(0,0,0,0.65),0_8px_0_#1A0F0A] overflow-hidden my-2">
              <div className="rickshaw-awning h-2.5 w-full border-b-2 border-[#1A0F0A]" />
              <div className="p-4 sm:p-5 text-center space-y-3">
                <div>
                  <p className="text-[11px] font-bold text-red-700 mb-0.5">
                    ঢাকার রাস্তার এন্ডলেস সারভাইভাল কমেডি গেম · ❤️❤️❤️
                  </p>
                  <h1 className="font-display text-2xl font-bold text-[#1F1915] leading-tight">
                    মামার টং দোকান
                  </h1>
                  <p className="text-xs text-amber-900/80 font-semibold mt-1">
                    চা-সিঙ্গারা দেও, ছদ্মবেশী ধরো, ভাইরাল ব্লগার-ট্যুরিস্ট সামলাও আর চাঁদাবাজকে কড়া জবাব দাও!
                  </p>
                </div>

                <button
                  type="button"
                  onClick={startEndlessGame}
                  className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white border-[3px] border-[#1A0F0A] shadow-[0_5px_0_#1A0F0A] active:translate-y-1 active:shadow-[0_1px_0_#1A0F0A] font-bold text-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>খেলা শুরু করুন</span>
                </button>

                <PWAInstallButton />

                <button
                  type="button"
                  onClick={handleSoundTest}
                  className="w-full py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-white border-[2.5px] border-[#1A0F0A] shadow-[0_3px_0_#1A0F0A] active:translate-y-0.5 active:shadow-none font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>🔊 সাউন্ড টেস্ট (Test Sound)</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRules(true)}
                    className="py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>খেলার নিয়ম</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHighScores(true)}
                    className="py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>🏆 Top Scorers</span>
                  </button>
                </div>
              </div>
            </div>

            <footer className="relative z-10 flex flex-wrap items-center justify-center gap-4 text-[11px] text-amber-100/85 pb-0.5">
              <button
                type="button"
                onClick={() => setLegalModal('about')}
                className="hover:text-white underline underline-offset-2 cursor-pointer"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-white underline underline-offset-2 cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-white underline underline-offset-2 cursor-pointer"
              >
                Terms
              </button>
            </footer>
            </div>
          </div>
        )}

        {/* PAUSED OVERLAY */}
        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
            <div className="w-full max-w-sm bg-[#FFFDF7] text-[#1F1915] border-[3px] border-[#1A0F0A] rounded-3xl shadow-[0_8px_0_#1A0F0A] p-5 text-center space-y-2.5">
              <h2 className="font-display text-2xl font-bold">বিরতি · Paused</h2>
              <p className="text-xs text-amber-900/75 font-semibold">
                {currentRank.titleBn} · মোট আয় ৳ {totalTaka} · ⭐ {respectPoints}
              </p>

              <button
                type="button"
                onClick={resumeGame}
                className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white border-[3px] border-[#1A0F0A] shadow-[0_4px_0_#1A0F0A] font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>আবার শুরু করো · Resume</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRules(true)}
                className="w-full py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>খেলার নিয়ম · How to Play</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAudioModal(true)}
                className="w-full py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Music className="w-4 h-4" />
                <span>ভয়েস স্টুডিও (Record/Upload MP3)</span>
              </button>

              <button
                type="button"
                onClick={startEndlessGame}
                className="w-full py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>নতুন কইরা শুরু · Restart</span>
              </button>

              <button
                type="button"
                onClick={returnToMenu}
                className="w-full py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-sm cursor-pointer"
              >
                মূল মেনু · Main Menu
              </button>
            </div>
          </div>
        )}

        {/* GAME OVER VIRAL NEWSPAPER SHARE CARD: "দৈনিক টং সংবাদ (Daily Tong News)" */}
        {gameState === 'GAME_OVER' && (
          <TongNewspaperCard
            stats={{
              playerName,
              totalTaka,
              respectPoints,
              rankTitle: currentRank.titleBn,
              bestCombo,
              servedCount: servedTotal,
              encountersFaced: encounterIdx + 1,
              slappedChadabaz: runHighlights.slappedChadabaz,
              paidChadabaz: runHighlights.paidChadabaz,
              caughtDisguisedKid: runHighlights.caughtDisguisedKid,
              reviewedByGoodBlogger: runHighlights.reviewedByGoodBlogger,
              lessons: runLessons.length > 0 ? runLessons : DAILY_LESSONS.slice(0, 3),
            }}
            onRestart={startEndlessGame}
            onSaveAndViewScores={() => {
              persistCurrentRun();
              setShowHighScores(true);
            }}
            onScoreSubmitted={(savedName) => {
              setPlayerName(savedName);
              savePlayerName(savedName);
            }}
          />
        )}

        {/* MODALS */}
        <HighScoresModal
          open={showHighScores}
          onClose={() => setShowHighScores(false)}
          scores={highScores}
          onClear={() => {
            clearHighScores();
            setHighScores([]);
            setCareerTotalCash(0);
          }}
        />

        <RulesModal open={showRules} onClose={() => setShowRules(false)} />

        <AudioSettingsModal
          open={showAudioModal}
          onClose={() => setShowAudioModal(false)}
        />

        <LegalInfoModal mode={legalModal} onClose={() => setLegalModal(null)} />
        <OfflineIndicator />
      </div>
      <Analytics />
    </div>
  );
}
