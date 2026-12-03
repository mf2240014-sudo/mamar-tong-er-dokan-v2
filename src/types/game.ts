export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'GAME_OVER';

export type CustomerPersonaType =
  | 'school_kid'
  | 'disguised_kid'
  | 'office_worker'
  | 'para_uncle'
  | 'good_blogger'
  | 'arrogant_youtuber'
  | 'gully_gang'
  | 'chadabaz'
  | 'viral_food_blogger'
  | 'neta_chadabaz'
  | 'corporate_boss'
  | 'foreign_tourist';

export type ScenarioCategory =
  | 'good_customer'
  | 'good_blogger'
  | 'underage_cigarette'
  | 'disguised_underage'
  | 'adult_cigarette'
  | 'gully_gang'
  | 'arrogant_youtuber'
  | 'chadabaz'
  | 'viral_food_blogger'
  | 'neta_chadabaz'
  | 'corporate_boss'
  | 'foreign_tourist';

export type DecisionOutcome =
  | 'serve_good'
  | 'refuse_good'
  | 'ask_age'
  | 'sell_underage_bad'
  | 'scold_underage_good'
  | 'sell_adult_unverified'
  | 'serve_adult_verified'
  | 'refuse_adult_verified'
  | 'reject_baki_good'
  | 'give_baki_bad'
  | 'slap_and_call_999'
  | 'pay_chadabaz_bad'
  | 'pay_neta_chadabaz'
  | 'brave_reject_neta'
  | 'wrong_chase_friendly_neta';

export interface VoiceProsody {
  rate?: string;
  pitch?: string;
  rateNum?: number;
  pitchNum?: number;
  volume?: number;
}

export interface DecisionButtonDef {
  id: DecisionOutcome;
  label: string;
}

export type CharacterExpression =
  | 'neutral'
  | 'happy'
  | 'nervous'
  | 'sweating'
  | 'puppy_eyes'
  | 'evil_smirk'
  | 'crying'
  | 'angry'
  | 'dizzy'
  | 'smug';

export type MamaMood = 'cheerful' | 'angry';

export interface RankDef {
  minRespect: number;
  titleBn: string;
  badgeEmoji: string;
}

export interface EncounterDef {
  id: string;
  category: ScenarioCategory;
  personaType: CustomerPersonaType;
  nameBn: string;
  roleLabelBn: string;
  expressionEmoji?: string;
  initialExpression?: CharacterExpression;
  initialSpeechBn: string;
  initialVoice?: VoiceProsody;
  stage2SpeechBn?: string;
  stage2Voice?: VoiceProsody;
  mamaAskAgeBn?: string;
  mamaAskVoice?: VoiceProsody;
  mamaActionShoutBn?: string;
  mamaShoutVoice?: VoiceProsody;
  mamaCheerfulBn?: string;
  mamaCheerfulVoice?: VoiceProsody;
  successReactionBn: string;
  successVoice?: VoiceProsody;
  failReactionBn?: string;
  failVoice?: VoiceProsody;
  rewardTaka: number;
  rewardRespect: number;
  bonusTitleBn?: string;
  moralLessonBn: string;
  propInHand?: 'tea_cup' | 'singara_plate' | 'nid_card' | 'cash_bundle' | 'umbrella' | 'none';
  showCashInHand?: boolean;
  isStarter?: boolean;
  isTwistRunner?: boolean;
  isFriendlyNetaBluff?: boolean;
  arrivalMode?: 'neutral_voice' | 'sfx_only';
  fixedButtonOrder?: boolean;
  patienceModifierSec?: number;
  mamaArrivalBn?: string;
  mamaFailShoutBn?: string;
  arrivalVoiceBaseName?: string;
  mamaArrivalVoiceBaseName?: string;
  successCustomerVoiceBaseName?: string;
  successMamaVoiceBaseName?: string;
  failCustomerVoiceBaseName?: string;
  failMamaVoiceBaseName?: string;
  stage1Buttons: [DecisionButtonDef, DecisionButtonDef];
  stage2Buttons?: [DecisionButtonDef, DecisionButtonDef];
}

export interface ActiveCharacter {
  uid: string;
  encounter: EncounterDef;
  x: number;
  y: number;
  targetX: number;
  phase: 'walking_in' | 'interacting' | 'reacting' | 'twist_escape' | 'walking_out';
  stage: 1 | 2;
  walkPhase: number;
  blinkTimer: number;
  isBlinking: boolean;
  talkingTimer: number;
  bubbleVisible: boolean;
  canReplayVoice?: boolean;
  speechBn: string;
  expression: CharacterExpression;
  showIdCard: boolean;
  showCashInHand: boolean;
  showFoodProp: 'tea_cup' | 'singara_plate' | null;
  slapRecoil: number;
  popOutEyes: boolean;
  scaredRun: boolean;
  reactionTimer: number;
  enterElapsed: number;
  exitElapsed: number;
  exitStartX: number;
  screenTimeSec: number;
  idleSeed: number;
  lookVariant: number;
}

export interface SlapEffect {
  active: boolean;
  targetX: number;
  targetY: number;
  progress: number;
  direction: 1 | -1;
}

export interface PoliceOfficerEntity {
  active: boolean;
  x: number;
  y: number;
  targetX: number;
  phase: 'rushing_in' | 'arresting' | 'escorting_out';
  walkPhase: number;
  shoutTimer: number;
  shoutVisible: boolean;
}

export interface FlyingCoin {
  id: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface TrafficVehicle {
  id: string;
  kind: 'rickshaw' | 'cng';
  x: number;
  y: number;
  speed: number;
  direction: 1 | -1;
  colorPrimary: string;
  colorAccent: string;
  wheelPhase: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

export type JuiceParticleKind =
  | 'heart'
  | 'golden_steam'
  | 'sweat_drop'
  | 'dust_cloud'
  | 'firework_coin'
  | 'spark_star';

export interface JuiceParticle {
  kind: JuiceParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface HighScoreEntry {
  id: string;
  playerName: string;
  totalTaka: number;
  respectPoints?: number;
  rankTitle?: string;
  dayReached: number;
  bestCombo: number;
  servedCount: number;
  dateISO: string;
}
