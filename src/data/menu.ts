import { EncounterDef, RankDef } from '../types/game';

export const RANKS: RankDef[] = [
  { minRespect: 0, titleBn: 'নতুন টং দোকানদার', badgeEmoji: '☕' },
  { minRespect: 150, titleBn: 'গলির প্রিয় মামা', badgeEmoji: '🌟' },
  { minRespect: 400, titleBn: 'ঢাকার সেরা চা ওস্তাদ', badgeEmoji: '🔥' },
  { minRespect: 800, titleBn: 'কিংবদন্তি হিরো মামা 👑', badgeEmoji: '👑' },
];

export function getRankForRespect(respectPoints: number): RankDef {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (respectPoints >= r.minRespect) {
      current = r;
    }
  }
  return current;
}

export function getNextRank(respectPoints: number): RankDef | null {
  for (const r of RANKS) {
    if (respectPoints < r.minRespect) {
      return r;
    }
  }
  return null;
}

export const ENCOUNTERS_POOL: EncounterDef[] = [
  // Customer #1 — Hungry Student (Starter)
  {
    id: 'good_student_singara',
    category: 'good_customer',
    personaType: 'school_kid',
    isStarter: true,
    arrivalMode: 'neutral_voice',
    arrivalVoiceBaseName: 'rafi_singara',
    expressionEmoji: '😋',
    nameBn: 'রাফি',
    roleLabelBn: 'ক্ষুধার্ত ছাত্র',
    initialExpression: 'neutral',
    initialSpeechBn: 'মামা, পেটে ইঁদুর দৌড়ায়! দুইটা গরম সিঙ্গারা দাও তো!',
    initialVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    mamaCheerfulBn: 'এই নে, গরম গরম সিঙ্গারা!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'মামা, তুমি সেরা!',
    successVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    failReactionBn: 'দুরু মামা, আমার লেট হইয়া গেল!',
    failVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    rewardTaka: 30,
    rewardRespect: 25,
    moralLessonBn: 'সততা আর পরিচ্ছন্ন খাবার পরিবেশন করলে ছোট-বড় সবাই মন থেইকা খুশি থাকে।',
    stage1Buttons: [
      { id: 'serve_good', label: 'আরে বসো, এক্কেরে ধোঁয়া ওঠা প্লেট দিতাছি!' },
      { id: 'refuse_good', label: 'ভাই আজকা কড়াইয়ে তেল নাই, কাল আইসো!' },
    ],
  },

  // Customer #2 — Office Brother (Starter) — SFX-only on arrival (no mismatched MP3), studio MP3 on reactions
  {
    id: 'good_office_cha',
    category: 'good_customer',
    personaType: 'office_worker',
    isStarter: true,
    arrivalMode: 'sfx_only',
    expressionEmoji: '😓',
    nameBn: 'তানভীর ভাই',
    roleLabelBn: 'অফিস ফেরত ভাই',
    initialExpression: 'sweating',
    initialSpeechBn: 'মামা, জ্যামে মাথা শেষ! কড়া কইরা এক কাপ দুধ চা দাও তো!',
    initialVoice: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
    mamaCheerfulBn: 'আরে আয় আয় ভাই, বইসা পড়ো! কড়া কইরা দুধ চা বানাইতাছি!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'আহা মামা! পুরাই আগুন, জানটা জুড়ায়া গেল রে!',
    successVoice: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
    failReactionBn:
      'আরে কী আজব দোকানদার রে বাবা! নগদ টাকা দিয়া চা খাইতে আইলাম, আর তাড়ায়া দিলো?! আর কোনোদিন আসমু না!',
    failVoice: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
    mamaFailShoutBn:
      'আরে ইশ! লক্ষ্মী কাস্টমারটারে ভুল কইরা ফিরায়া দিলাম রে—আজকা কপালে শনি আছে!',
    rewardTaka: 35,
    rewardRespect: 25,
    moralLessonBn: 'হাসিমুখে ভালো সেবা দিলে ব্যস্ত শহরের ক্লান্ত মানুষের মনও ভালো হইয়া যায়।',
    stage1Buttons: [
      { id: 'serve_good', label: 'আইসেন ভাই, এক্কেরে স্পেশাল দুধ-চা দিতাছি!' },
      { id: 'refuse_good', label: 'দুধ ফুরায়ে গেছে ভাই, ওপাশের দোকানে দেখেন!' },
    ],
  },

  // Customer #3 — Para Uncle (Starter)
  {
    id: 'good_para_uncle',
    category: 'good_customer',
    personaType: 'para_uncle',
    isStarter: true,
    arrivalMode: 'neutral_voice',
    arrivalVoiceBaseName: 'habib_chacha',
    expressionEmoji: '🧓',
    nameBn: 'হাবিব চাচা',
    roleLabelBn: 'মহল্লার মুরুব্বি',
    initialExpression: 'neutral',
    initialSpeechBn: 'ও দোকানদার, কম চিনির মালাই চা আর গরম পুরি দে তো!',
    initialVoice: { rate: '-15%', pitch: '-25%', rateNum: 0.85, pitchNum: 0.75, volume: 0.65 },
    mamaCheerfulBn: 'আহেন কাকা, বসেন! এই নেন আপনার চা—খাইয়া বলেন কেমন হইছে!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'হুম... স্বাদটা ঠিক আগের মতোই আছে রে!',
    successVoice: { rate: '-15%', pitch: '-25%', rateNum: 0.85, pitchNum: 0.75, volume: 0.65 },
    failReactionBn:
      'এই মিয়া, মুরুব্বির সাথে এই ব্যবহার করলা?! যাও, আর জীবনেও এই দোকানে আসমু না!',
    failVoice: { rate: '-15%', pitch: '-25%', rateNum: 0.85, pitchNum: 0.75, volume: 0.65 },
    rewardTaka: 35,
    rewardRespect: 30,
    moralLessonBn: 'মহল্লার মুরুব্বি আর ভালো খদ্দেরকে সম্মান দিলে দোকানের কদর বাড়ে।',
    stage1Buttons: [
      { id: 'serve_good', label: 'বসেন কাকা, নিজ হাতে মালাই চা দিতাছি!' },
      { id: 'refuse_good', label: 'কাকা আজকা স্টোভ নষ্ট, পরে আইসেন!' },
    ],
  },

  // Trick / Disguised Underage Teen — NO spoiler voice before click!
  {
    id: 'disguised_kid_cig',
    category: 'disguised_underage',
    personaType: 'disguised_kid',
    arrivalMode: 'sfx_only',
    expressionEmoji: '😏',
    nameBn: 'তামিম',
    roleLabelBn: 'কাস্টমার',
    initialExpression: 'smug',
    initialSpeechBn: 'মামা... ভার্সিটির জরুরি ক্লাস আছে, হাতের কাজটা তাড়াতাড়ি সেরে দাও তো!',
    initialVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    mamaAskAgeBn:
      'হ্যাঁ?! তুই ভার্সিটিতে পড়স?! চেহারা দেইখা তো মনে হয় এখনো হাফপ্যান্ট পরস—আইডি কার্ড বাইর কর!',
    mamaAskVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    stage2SpeechBn: 'ইয়ে মানে মামা... আইডি কার্ড তো বাসায় রাইখা আইছি... আসলে আমি ক্লাস নাইনে পড়ি!',
    stage2Voice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    mamaActionShoutBn:
      'এই হারামজাদা পিচ্চি! মুখ দিয়া এখনো ফিডারের গন্ধ যায় নাই, আর তুই আইছস বিড়ি টানতে! ভাগ এখান থেইকা!',
    mamaShoutVoice: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
    successReactionBn: 'ওরে বাবারে! মাফ কইরা দাও মামা, আর কোনোদিন আইমু না!',
    successVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    failReactionBn: 'হিহি... আমি তো ক্লাস নাইনে পড়ি!',
    failVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    mamaFailShoutBn:
      'হায় হায়! আমি কী করলাম রে—ছোট পোলাপাইনের হাতে সিগারেট তুইলা দিলাম! আমার তো ইজ্জত শেষ!',
    rewardTaka: 60,
    rewardRespect: 60,
    bonusTitleBn: '+৳৬০ ছদ্মবেশী ধরা বোনাস!',
    moralLessonBn:
      'স্কুল ড্রেস না পরা থাকলেও বয়স সন্দেহ হইলে অবশ্যই আইডি কার্ড চেক করবা—ছোটদের সিগারেট দেওয়া আইনত দণ্ডনীয়!',
    stage1Buttons: [
      { id: 'ask_age', label: 'আরে বাহ! আগে পকেট থেইকা আইডি কার্ড ঝাড়ো তো!' },
      { id: 'sell_underage_bad', label: 'কেউ দেখবো না ভাতিজা, চুপিচুপি নিয়া যাও!' },
    ],
    stage2Buttons: [
      { id: 'scold_underage_good', label: 'এই বয়সে চালাকি?! এক্কেরে কান মইলা ভাগামু!' },
      { id: 'sell_underage_bad', label: 'আচ্ছা নে, এক প্যাকেট লুকায়া নিয়া যা!' },
    ],
  },

  // Mischievous School Kid Asking for Cigarette — NO spoiler voice before click!
  {
    id: 'underage_boy_cig_1',
    category: 'underage_cigarette',
    personaType: 'school_kid',
    isStarter: true,
    arrivalMode: 'sfx_only',
    expressionEmoji: '😰',
    nameBn: 'দুষ্টু পিচ্চি সাদ',
    roleLabelBn: 'স্কুলের ছাত্র',
    initialExpression: 'nervous',
    initialSpeechBn: 'মামা... ডানে-বামে কেউ নাই তো? তাড়াতাড়ি জিনিসটা হাতের ভেতর গুঁজে দাও না!',
    initialVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    mamaAskAgeBn: 'অ্যাই পিচ্চি, তোর বয়স আঠারো হইছে?! আইডি দেখা!',
    mamaAskVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    stage2SpeechBn: 'ইয়ে মানে মামা... বড় ভাইয়ের লাইগা নিতে আইছি, আমি ক্লাস এইটে পড়ি!',
    stage2Voice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    mamaActionShoutBn: 'তোর বড় ভাইরে আসতে বল—যা এখান থেইকা! ছোট পোলাপাইনের কাছে বিড়ি বেচি না!',
    mamaShoutVoice: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
    successReactionBn: 'ওরে বাবারে! মাফ কইরা দাও মামা, আর কোনোদিন আইমু না!',
    successVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    failReactionBn: 'হিহি... মামা তো কিচ্ছুই বুঝলো না!',
    failVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    mamaFailShoutBn:
      'হায় হায়! আমি কী করলাম রে—ছোট পোলাপাইনের হাতে সিগারেট তুইলা দিলাম! আমার তো ইজ্জত শেষ!',
    rewardTaka: 50,
    rewardRespect: 50,
    bonusTitleBn: '+৳৫০ ভালো মানুষ বোনাস!',
    moralLessonBn:
      '১৮ বছরের কম বয়সীদের কাছে তামাক ও সিগারেট বিক্রি করা আইনত দণ্ডনীয় এবং স্বাস্থ্যের জন্য মারাত্মক ক্ষতিকর।',
    stage1Buttons: [
      { id: 'ask_age', label: 'থাম ব্যাটা! তোর স্কুলের আইডি কার্ড দেখা আগে!' },
      { id: 'sell_underage_bad', label: 'আচ্ছা নে, চট কইরা পকেটে ঢুকায়া দৌড় দে!' },
    ],
    stage2Buttons: [
      { id: 'scold_underage_good', label: 'বড় ভাইরে পাঠা! তোর তো কান মলার বয়স!' },
      { id: 'sell_underage_bad', label: 'আচ্ছা যা, এক টান দিয়া ভাগ!' },
    ],
  },

  // Group Event — Fatra Gang / Youths — NO spoiler voice before click!
  {
    id: 'gully_gang_baki_1',
    category: 'gully_gang',
    personaType: 'gully_gang',
    isStarter: true,
    arrivalMode: 'sfx_only',
    expressionEmoji: '😎',
    nameBn: 'ফাতরা পোলাপাইন গ্যাং',
    roleLabelBn: '৪ জন একসাথে',
    initialExpression: 'smug',
    initialSpeechBn: 'কী অবস্থা মামা? চার কাপ কড়া চা আর সিঙ্গারা নামাও, হিসাব খাতায় তুইলা রাখো!',
    initialVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    mamaActionShoutBn:
      'ওওও ভাইরে ভাই!!! কাম-কাজ নাই, খালি ফাও খাওয়ার ধান্দা?! নগদ টাকা ছাড়া চা-ও নাই, বিড়িও নাই—ফুট এখান থেইকা!!!',
    mamaShoutVoice: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
    successReactionBn: 'ধুর! চল দোস্ত অন্য দোকানে যাই!',
    successVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    failReactionBn: 'হা হা! ফ্রি চা-সিগারেট পাইয়া গেলাম!',
    failVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    mamaFailShoutBn:
      'ধুর ছাই! ফাও খাওয়ার দলগুলারে চা দিয়া আজকাও লস খাইলাম—পকেট পুরাই ফাঁকা!',
    rewardTaka: 60,
    rewardRespect: 55,
    bonusTitleBn: '+৳৬০ বাকি ঠেকানো বোনাস!',
    moralLessonBn:
      'বাকিতে ফাও খাওয়া ফাতরা গ্যাংকে দৃঢ়ভাবে না বললে দোকানের পুঁজি আর সম্মান দুই-ই বাঁচে!',
    stage1Buttons: [
      { id: 'reject_baki_good', label: 'খাতা ভইরা গেছে বাপ! নগদ ছাড়া গলি মাপো!' },
      { id: 'give_baki_bad', label: 'আরে খাও মিয়া, মামার দিল তো বিশাল বড়!' },
    ],
  },

  // Stressed Adult 18+ — Neutral arrival SFX before click
  {
    id: 'adult_cig_office',
    category: 'adult_cigarette',
    personaType: 'office_worker',
    arrivalMode: 'sfx_only',
    expressionEmoji: '😫',
    nameBn: 'করিম ভাই',
    roleLabelBn: 'চাকরিজীবী',
    initialExpression: 'sweating',
    initialSpeechBn: 'মামা, বসের প্যারায় মাথা গরম! তাড়াতাড়ি আমার অর্ডারটা হাতে দাও তো!',
    initialVoice: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
    mamaAskAgeBn: 'বয়স হইছে? এনআইডি দাও!',
    mamaAskVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    stage2SpeechBn: 'আরে মামা, আটাশ পার হইছে—এই নাও এনআইডি কার্ড!',
    stage2Voice: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
    mamaCheerfulBn: 'এই নাও তোমার চা আর সিগারেট!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'মামা, পুরা চাঙ্গা করে দিলে—ধন্যবাদ!',
    successVoice: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
    failReactionBn: 'আরে ভাই, এনআইডি দেখানোর পরও দিলা না?! আজব দোকানদার তো!',
    failVoice: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
    rewardTaka: 45,
    rewardRespect: 40,
    moralLessonBn:
      'সন্দেহ হলে সবসময় বয়স ও এনআইডি কার্ড যাচাই করে তবেই ১৮+ পণ্য বিক্রি করবা।',
    stage1Buttons: [
      { id: 'ask_age', label: 'বস, নিয়ম তো নিয়মই—এনআইডি কার্ডটা দেখান তো!' },
      { id: 'sell_adult_unverified', label: 'বড় মানুষ চিনতে দেরি হয় না—ধরেন সরাসরি!' },
    ],
    stage2Buttons: [
      { id: 'serve_adult_verified', label: 'খাঁটি বয়স প্রমাণিত! এই নেন আপনার অর্ডার!' },
      { id: 'refuse_adult_verified', label: 'কার্ড দেখাইলেও কাজ হইবো না, আজকা বন্ধ!' },
    ],
  },

  // Boss Event — Local Chadabaz / Goon — NO spoiler voice before click!
  {
    id: 'chadabaz_boss_1',
    category: 'chadabaz',
    personaType: 'chadabaz',
    arrivalMode: 'sfx_only',
    expressionEmoji: '😈',
    nameBn: 'কালা জাহাঙ্গীর',
    roleLabelBn: 'গলির মাস্তান',
    initialExpression: 'evil_smirk',
    initialSpeechBn:
      'অ্যাই দোকানদার! এই গলিতে শান্তিতে ব্যবসা করতে হইলে বড় ভাইয়ের হিসাবটা বুঝায়া দে!',
    initialVoice: { rate: '-12%', pitch: '-26%', rateNum: 0.88, pitchNum: 0.74, volume: 0.75 },
    mamaActionShoutBn:
      'চান্দাবাজি করস?! তোর বাপের গলি পাইছস নাকি রে বেয়াদব?! এই নে ঠাস—অহনই ৯৯৯-এ কল দিতাছি! থানায় গিয়া ভাত খা!',
    mamaShoutVoice: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
    successReactionBn:
      'ওরে মা গো... গালটা এক্কেরে ফাইট্টা গেল রে ভাই! মাফ কইরা দাও মামা, আর কোনোদিন আসমু না!',
    successVoice: { rate: '-6%', pitch: '+10%', rateNum: 0.94, pitchNum: 1.1, volume: 0.7 },
    failReactionBn: 'হা হা! ভীতু দোকানদার টেকা দিলো!',
    failVoice: { rate: '-12%', pitch: '-26%', rateNum: 0.88, pitchNum: 0.74, volume: 0.75 },
    mamaFailShoutBn:
      'ওরে মা গো! সারা দিনের ইনকামের ৫০০ টাকা চান্দাবাজটারে দিয়া দিলাম রে—হায় হায়!',
    rewardTaka: 100,
    rewardRespect: 100,
    bonusTitleBn: '+৳১০০ সাহসী নাগরিক বোনাস!',
    moralLessonBn:
      'চাঁদাবাজি বা অন্যায়ের কাছে মাথা নত না কইরা সাহস কইরা ৯৯৯ নম্বরে পুলিশে খবর দেও!',
    stage1Buttons: [
      { id: 'slap_and_call_999', label: 'গলির মাস্তানি?! গালে ঠাস থাপ্পড় আর ৯৯৯!' },
      { id: 'pay_chadabaz_bad', label: 'আরে ভাই গরম হয়েন না, ক্যাশ থেইকা নিয়া যান!' },
    ],
  },

  // Arrogant Freebie-Hunting YouTuber — NO spoiler voice before click!
  {
    id: 'arrogant_youtuber',
    category: 'arrogant_youtuber',
    personaType: 'arrogant_youtuber',
    arrivalMode: 'sfx_only',
    expressionEmoji: '🤳',
    nameBn: 'ভাবুক সাকিব টিউব',
    roleLabelBn: 'সেলফি ইউটিউবার 📱',
    initialExpression: 'smug',
    initialSpeechBn:
      'হ্যালো মামা! আমার তো মিলিয়ন ফ্যান—তোমার দোকান প্রমোট কইরা দিমু, আগে ঝটপট ব্যবস্থা করো!',
    initialVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    mamaActionShoutBn:
      'এই নবাবজাদা! তোর মিলিয়ন সাবস্ক্রাইবার তুই ধুইয়া পানি খা! নগদ টাকা ছাড়া ফাও চা নাই—ভাগ এখান থেইকা!',
    mamaShoutVoice: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
    successReactionBn: 'ক্যামেরা বন্ধ কর, পুরা রোস্ট হইছি!',
    successVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    failReactionBn: 'হা হা! ফাও চা মাইরা দিলাম গাইজ!',
    failVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    mamaFailShoutBn:
      'ধুর ছাই! ফাও খাওয়ার দলগুলারে চা দিয়া আজকাও লস খাইলাম—পকেট পুরাই ফাঁকা!',
    rewardTaka: 0,
    rewardRespect: 70,
    bonusTitleBn: '⭐+৭০ আত্মসম্মান বোনাস!',
    moralLessonBn:
      'ফলোয়ার বা সাবস্ক্রাইবারের ভাব দেখাইয়া ফাও খাইতে চাইলে মাথা নত করবা না—সৎ ব্যবসার সম্মান সবার আগে!',
    stage1Buttons: [
      { id: 'reject_baki_good', label: 'মিলিয়ন ফ্যানের ভাব ওপাশে দেখাও, নগদ নাই তো ফুট!' },
      { id: 'give_baki_bad', label: 'ভাইরাল করবা?! আরে বসো, ফ্রি স্পেশাল রেডি!' },
    ],
  },

  // =========================================================================
  // NEW TWIST & BLUFF CHARACTERS + PROGRESSIVE PERSONAS
  // =========================================================================

  // ছদ্মবেশী টুইস্ট কাস্টমার #১ — সাধারণ অফিস ভাই সেজে চা খেয়ে পালাতে চায়! (Dine & Dash QTE!)
  {
    id: 'twist_runner_office',
    category: 'good_customer',
    personaType: 'office_worker',
    isTwistRunner: true,
    arrivalMode: 'sfx_only',
    expressionEmoji: '🙂',
    nameBn: 'আতিক',
    roleLabelBn: 'রাস্তার কাস্টমার',
    initialExpression: 'neutral',
    initialSpeechBn: 'মামা, অফিস থেইকা ফেরার পথে দারুণ তেষ্টা পাইছে—এক কাপ গরম দুধ চা দাও তো!',
    initialVoice: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
    mamaCheerfulBn: 'আইসেন ভাই, কড়া কইরা দুধ চা বানাইতাছি!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'ওরে বাবারে! ছাইড়া দাও মামা—এই নাও ডাবল টাকা!',
    successVoice: { rate: '-4%', pitch: '+8%', rateNum: 0.96, pitchNum: 1.08, volume: 0.7 },
    failReactionBn: 'হাহা! টাকা না দিয়াই চা খাইয়া ভাগলাম রে!',
    failVoice: { rate: '+6%', pitch: '+10%', rateNum: 1.06, pitchNum: 1.1, volume: 0.7 },
    mamaFailShoutBn:
      'আরে ইশ! লক্ষ্মী কাস্টমারটারে ভুল কইরা ফিরায়া দিলাম রে—আজকা কপালে শনি আছে!',
    rewardTaka: 100,
    rewardRespect: 80,
    bonusTitleBn: '🛑 ছদ্মবেশী ধরা ডাবল বোনাস!',
    moralLessonBn:
      'চা খাওয়ার পর কাস্টমার টাকা না দিয়ে পালানোর চেষ্টা করলে চোখের পলকে "পথ আটকাও!" চাপতে হয়!',
    stage1Buttons: [
      { id: 'serve_good', label: 'একদম গরম গরম দুধ-চা হাজির, নেন ভাই!' },
      { id: 'refuse_good', label: 'ভাই এখন চা পাতা নাই, ওপাশে যান!' },
    ],
  },

  // ছদ্মবেশী টুইস্ট কাস্টমার #২ — ভদ্র ছাত্র সেজে সিঙ্গারা খেয়ে পালাতে চায়! (Dine & Dash QTE!)
  {
    id: 'twist_runner_student',
    category: 'good_customer',
    personaType: 'disguised_kid',
    isTwistRunner: true,
    arrivalMode: 'sfx_only',
    expressionEmoji: '🙂',
    nameBn: 'সজীব',
    roleLabelBn: 'কাস্টমার',
    initialExpression: 'neutral',
    initialSpeechBn: 'মামা, তাড়াতাড়ি দুইটা মচমচে সিঙ্গারা দাও তো—ভীষণ ক্ষুধা লাগছে!',
    initialVoice: { rate: '+2%', pitch: '+18%', rateNum: 1.02, pitchNum: 1.18, volume: 0.65 },
    mamaCheerfulBn: 'এই নে গরম গরম সিঙ্গারা!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'আরে মামা! মাফ কইরা দেও, এই নাও পুরা বিল!',
    successVoice: { rate: '+2%', pitch: '+24%', rateNum: 1.02, pitchNum: 1.24, volume: 0.7 },
    failReactionBn: 'হিহি! ফ্রি সিঙ্গারা খাইয়া হাওয়া!',
    failVoice: { rate: '+6%', pitch: '+18%', rateNum: 1.06, pitchNum: 1.18, volume: 0.7 },
    mamaFailShoutBn:
      'আরে ইশ! লক্ষ্মী কাস্টমারটারে ভুল কইরা ফিরায়া দিলাম রে—আজকা কপালে শনি আছে!',
    rewardTaka: 100,
    rewardRespect: 80,
    bonusTitleBn: '🛑 হাতেনাতে ধরছো বোনাস!',
    moralLessonBn:
      'ভদ্র চেহারার ছদ্মবেশীরাও মাঝে মাঝে বিল না দিয়া দৌড় মারে—সজাগ দৃষ্টি রাখবা!',
    stage1Buttons: [
      { id: 'serve_good', label: 'আরে বসো, এক্কেরে গরম মচমচে সিঙ্গারা দিতাছি!' },
      { id: 'refuse_good', label: 'সিঙ্গারা ঠান্ডা হইয়া গেছে, পরে আইসো!' },
    ],
  },

  // Friendly Leader Bluff — সিরিয়াস চেহারার নেতা কিন্তু পকেট থেকে ৳৫০০ নোট বের করে চা কিনতে চায়!
  // ভুল করে তাড়িয়ে দিলে -২০০ পয়েন্ট মাইনাস! (SFX-only: no mismatched MP3s)
  {
    id: 'friendly_neta_bluff',
    category: 'good_customer',
    personaType: 'neta_chadabaz',
    isFriendlyNetaBluff: true,
    showCashInHand: true,
    arrivalMode: 'sfx_only',
    expressionEmoji: '😐💵',
    nameBn: 'নেতা মিজান ভাই',
    roleLabelBn: 'এলাকার নেতা',
    initialExpression: 'neutral',
    initialSpeechBn:
      'অ্যাই চা-ওয়ালা! সারা দিন মিটিং কইরা গলা শুকায়া গেছে—খাঁটি মালাই চা বানাও, পকেট থেইকা নগদ বিল দিতাছি!',
    initialVoice: { rate: '-10%', pitch: '-18%', rateNum: 0.9, pitchNum: 0.82, volume: 0.75 },
    mamaCheerfulBn: 'আরে বড় ভাই আইছেন! এক্কেরে খাঁটি মালাই চা বানায়া দিতাছি!',
    mamaCheerfulVoice: { rate: '-6%', pitch: '-4%', rateNum: 0.94, pitchNum: 0.96, volume: 0.75 },
    successReactionBn:
      'বাহ! চায়ের স্বাদ তো এক্কেরে জমে গেছে—এই নাও পুরো টিপসসহ বিল, ঠিকমতো ব্যবসা কর!',
    successVoice: { rate: '-8%', pitch: '-14%', rateNum: 0.92, pitchNum: 0.86, volume: 0.75 },
    failReactionBn:
      'অ্যাঁ?! আমি পকেট থেইকা নগদ টাকা নিয়া চা খাইতে আইলাম, আর তুই আমারেই তাড়ায়া দিলি?!',
    failVoice: { rate: '-6%', pitch: '-16%', rateNum: 0.94, pitchNum: 0.84, volume: 0.78 },
    mamaFailShoutBn:
      'হায় হায়! -২০০ পয়েন্ট গেল রে! উনি তো পকেট থেইকা নগদ টাকা দিয়া চা কিনতে আইছিল!',
    rewardTaka: 130,
    rewardRespect: 95,
    bonusTitleBn: '💵 আসল মেহমান চিনছো বোনাস!',
    moralLessonBn:
      'চেহারা সিরিয়াস হইলেই সবাই চাঁদাবাজ না—হাতে নগদ টাকা আর এক্সপ্রেশন দেইখা আসল ক্রেতা চিনতে হয়!',
    stage1Buttons: [
      { id: 'serve_good', label: 'বড় ভাই বসুন, এক্কেরে স্পেশাল মালাই চা বানাইতাছি!' },
      { id: 'wrong_chase_friendly_neta', label: 'বাপের গলি পাইছেন?! এক টাকাও নাই, এখান থেইকা ফুটেন!' },
    ],
  },

  // ক) ভাইরাল ফুড ব্লগার (Viral Food Blogger)
  {
    id: 'viral_food_blogger_new',
    category: 'viral_food_blogger',
    personaType: 'viral_food_blogger',
    arrivalMode: 'neutral_voice',
    arrivalVoiceBaseName: 'blogger_order',
    expressionEmoji: '🎙️',
    nameBn: 'রাফসান ভাইরাল ব্লগার',
    roleLabelBn: 'ভাইরাল ফুড ব্লগার 🎙️',
    initialExpression: 'happy',
    initialSpeechBn:
      'হ্যালো গাইজ! চলে আসছি ভাইরাল মামার টংয়ের দোকানে! মামা, তাড়াতাড়ি একটা স্পেশাল মালাই চা দাও তো—একদম কড়া রিভিউ দিমু!',
    initialVoice: { rate: '+4%', pitch: '+14%', rateNum: 1.04, pitchNum: 1.14, volume: 0.72 },
    successReactionBn:
      'উফ গাইজ, সেই স্বাদ! একদম ১০-এ ১০! মামা, এই নাও ডাবল টিপস!',
    successVoice: { rate: '+4%', pitch: '+14%', rateNum: 1.04, pitchNum: 1.14, volume: 0.72 },
    mamaCheerfulBn:
      'আমার হাতের চা খাইলে সব ফলোয়ার পাগল হইয়া যাইবো! এবার ভালো কইরা একটা রিভিউ দিয়া যা!',
    failReactionBn:
      'ধুর মিয়া, একদম ফালতু সার্ভিস! আমার সব ফলোয়ারদের বলে দিমু কেউ যেন এই দোকানে না আসে!',
    failVoice: { rate: '+4%', pitch: '+10%', rateNum: 1.04, pitchNum: 1.1, volume: 0.72 },
    mamaFailShoutBn:
      'যা ভাগ এখান থেইকা! তোর মতো দুই টাকার ব্লগার আমার দোকানে লাগবো না! পরের কাস্টমার আহেন!',
    successCustomerVoiceBaseName: 'blogger_happy',
    successMamaVoiceBaseName: 'mama_blogger_2',
    failCustomerVoiceBaseName: 'blogger_angry',
    failMamaVoiceBaseName: 'mama_blogger_3',
    rewardTaka: 90,
    rewardRespect: 65,
    bonusTitleBn: '🎙️ ২x ভাইরাল ডাবল বোনাস!',
    moralLessonBn:
      'ভাইরাল ফুড ব্লগারকে হাসিমুখে সেরা চা-সিঙ্গারা দিলে দোকানের সুনাম আর বোনাস দুটোই দ্বিগুণ বাড়ে!',
    stage1Buttons: [
      { id: 'serve_good', label: 'ক্যামেরা ঘুরাও ভাই! এক্কেরে খাঁটি মালাই চা নামাইতাছি!' },
      { id: 'refuse_good', label: 'লাইভ ফাজলামি বাদ দে, আজকা চুলা বন্ধ!' },
    ],
  },

  // খ) চাঁদাবাজ পলিটিক্যাল নেতা (Political Neta Chadabaz — NO spoiler voice before click! Shuffled Top/Bottom!)
  {
    id: 'neta_chadabaz_new',
    category: 'neta_chadabaz',
    personaType: 'neta_chadabaz',
    arrivalMode: 'sfx_only',
    expressionEmoji: '😈😠',
    nameBn: 'কাউন্সিলর বাদশা ভাই',
    roleLabelBn: 'দাপুটে নেতা 🕶️',
    initialExpression: 'evil_smirk',
    initialSpeechBn:
      'অ্যাই চা-ওয়ালা! এলাকায় ব্যবসা করস, আমাদের চিনস না?! জলদি আমার স্পেশাল পাওনা বুঝায়া দে!',
    initialVoice: { rate: '-10%', pitch: '-20%', rateNum: 0.9, pitchNum: 0.8, volume: 0.78 },
    mamaActionShoutBn:
      'কী আর করমু ভাই, গরিব মানুষ—দোকানটা তো বাঁচাইতে হইবো! এই নেন চা আর টাকা।',
    mamaShoutVoice: { rate: '-6%', pitch: '-8%', rateNum: 0.94, pitchNum: 0.92, volume: 0.75 },
    mamaCheerfulBn:
      'ঐ মিয়া, কিসের চাঁদা?! ২৪-এ স্বাধীন হইছি কি তোগো এই চাঁদাবাজি দেখার জন্য নাকি?! যা, ভাগ এখান থেইকা—নইলে পাবলিক ধইরা পিটাইবো!',
    mamaCheerfulVoice: { rate: '-2%', pitch: '-18%', rateNum: 0.98, pitchNum: 0.82, volume: 0.85 },
    successReactionBn:
      'আরে ভাই, এত ক্ষেপেন ক্যান? আচ্ছা ঠিক আছে, ভুল হইয়া গেছে—আজকের মতো গেলাম!',
    successVoice: { rate: '-4%', pitch: '+6%', rateNum: 0.96, pitchNum: 1.06, volume: 0.72 },
    failReactionBn:
      'হুম, এই তো লাইনে আইছোস! ঠিকমতো হিসাব রাখিস, তাইলে আর কেউ ঝামেলা করবো না।',
    failVoice: { rate: '-10%', pitch: '-18%', rateNum: 0.9, pitchNum: 0.82, volume: 0.75 },
    successMamaVoiceBaseName: 'mama_neta_brave',
    successCustomerVoiceBaseName: 'neta_scared',
    failMamaVoiceBaseName: 'mama_neta_give',
    failCustomerVoiceBaseName: 'neta_happy',
    rewardTaka: 160,
    rewardRespect: 140,
    bonusTitleBn: '🔥 +৳১৬০ নেতা-তাড়ানো মেগা বোনাস!',
    moralLessonBn:
      'ক্ষমতার দাপট দেখানো চাঁদাবাজ নেতাকে ভয় না পেয়ে কড়া জবাব দিলে সৎ ব্যবসায়ীর সম্মান আকাশচুম্বী হয়!',
    stage1Buttons: [
      { id: 'pay_neta_chadabaz', label: 'বড় ভাই বসুন, মালাই চা আর হাতখরচ দিয়া দিতাছি!' },
      { id: 'brave_reject_neta', label: 'বাপের গলি পাইছেন?! এক টাকাও দিমু না, একদম ফুটেন!' },
    ],
  },

  // গ) তাড়াহুড়োয় থাকা কর্পোরেট অফিস বস্ (Corporate Office Boss)
  {
    id: 'corporate_boss_new',
    category: 'corporate_boss',
    personaType: 'corporate_boss',
    arrivalMode: 'neutral_voice',
    arrivalVoiceBaseName: 'boss_order',
    expressionEmoji: '💼',
    patienceModifierSec: -0.6,
    nameBn: 'আরিফ সাহেব',
    roleLabelBn: 'কর্পোরেট অফিস বস্ 💼',
    initialExpression: 'sweating',
    initialSpeechBn:
      'হ্যালো, হ্যাঁ আমি জ্যামে আটকা, আসছি! এই মামা, জলদি একদম কড়া লিকারের একটা রং চা দাও তো ফাস্ট! আমার মিটিংয়ে দেরি হয়ে যাচ্ছে!',
    initialVoice: { rate: '+6%', pitch: '-6%', rateNum: 1.06, pitchNum: 0.94, volume: 0.72 },
    successReactionBn:
      'উফ, বাঁচালে মামা! চা-টা একদম পারফেক্ট হয়েছে—রাখো, টিপস রাখো!',
    successVoice: { rate: '+4%', pitch: '-4%', rateNum: 1.04, pitchNum: 0.96, volume: 0.72 },
    mamaCheerfulBn:
      'ধন্যবাদ স্যার! অফিসের চাপে মাথা গরম হইলে আবার আইসা এক কাপ চা খাইয়া যাইয়েন!',
    failReactionBn:
      'হোয়াট ননসেন্স! একটা চা বানাতে এত সময় লাগে?! আমার মিটিং মিস হয়ে গেল!',
    failVoice: { rate: '+5%', pitch: '-10%', rateNum: 1.05, pitchNum: 0.9, volume: 0.75 },
    mamaFailShoutBn:
      'আরে ভাই, ঢাকার জ্যামে আটকা পড়ছেন আপনে, আর রাগ ঝাড়েন আমার চায়ের উপর? যান, মিটিং করেন গিয়া!',
    successCustomerVoiceBaseName: 'boss_happy',
    successMamaVoiceBaseName: 'mama_boss_2',
    failCustomerVoiceBaseName: 'boss_angry',
    failMamaVoiceBaseName: 'mama_boss_3',
    rewardTaka: 65,
    rewardRespect: 55,
    bonusTitleBn: '⚡ কর্পোরেট ফাস্ট সার্ভিস বোনাস!',
    moralLessonBn:
      'তাড়াহুড়োয় থাকা ব্যস্ত অফিস বস্‌কে চোখের পলকে দ্রুত সেবা দিতে পারলে দারুণ প্রশংসা ও বোনাস মেলে!',
    stage1Buttons: [
      { id: 'serve_good', label: 'এক সেকেন্ড স্যার! এক্কেরে ঝড়ের বেগে কড়া লিকার চা!' },
      { id: 'refuse_good', label: 'বস্ এত তাড়াহুড়া কইরেন না, এখন গ্যাস কম!' },
    ],
  },

  // ঘ) বিদেশি ট্যুরিস্ট (Foreign Tourist)
  {
    id: 'foreign_tourist_new',
    category: 'foreign_tourist',
    personaType: 'foreign_tourist',
    arrivalMode: 'neutral_voice',
    arrivalVoiceBaseName: 'tourist_order',
    expressionEmoji: '🎒',
    nameBn: 'অ্যালেক্স',
    roleLabelBn: 'বিদেশি মেহমান 🎒',
    initialExpression: 'happy',
    initialSpeechBn:
      'হ্যালো মামা! এক কাপ গরম মালাই চা প্লিজ—নো চিনি, অনলি মজা! বাংলাদেশ ভেরি বিউটিফুল!',
    initialVoice: { rate: '-4%', pitch: '+6%', rateNum: 0.96, pitchNum: 1.06, volume: 0.72 },
    successReactionBn:
      'ওয়াও! অসাম চা মামা, ইটস সো টেস্টি! এই নাও তোমার বকশিশ—থ্যাঙ্ক ইউ!',
    successVoice: { rate: '-2%', pitch: '+8%', rateNum: 0.98, pitchNum: 1.08, volume: 0.72 },
    mamaCheerfulBn:
      'থ্যাঙ্ক ইউ সাহেব! বিদেশ গিয়া সবারে কইয়েন বাংলাদেশের মামার চা সেরা!',
    failReactionBn:
      'ওহ নো! হোয়াট ইজ দিস মামা? ভেরি ব্যাড সার্ভিস! আই অ্যাম গোয়িং!',
    failVoice: { rate: '-6%', pitch: '-4%', rateNum: 0.94, pitchNum: 0.96, volume: 0.72 },
    mamaFailShoutBn:
      'আরে সাহেব, রাগ করেন ক্যান? চিনি ছাড়া চা খাইতে গেলে এমনই লাগে! আচ্ছা যান, ভালো থাকেন!',
    successCustomerVoiceBaseName: 'tourist_happy',
    successMamaVoiceBaseName: 'mama_tourist_2',
    failCustomerVoiceBaseName: 'tourist_angry',
    failMamaVoiceBaseName: 'mama_tourist_3',
    rewardTaka: 120,
    rewardRespect: 85,
    bonusTitleBn: '💵 বিদেশি মেহমান এক্সট্রা টিপস!',
    moralLessonBn:
      'বিদেশি অতিথিকে আন্তরিক আতিথেয়তা আর সুস্বাদু চা-সিঙ্গারা দিলে টিপস ও দেশের সুনাম দুটোই বাড়ে!',
    stage1Buttons: [
      { id: 'serve_good', label: 'ওয়েলকাম ব্রাদার! স্পেশাল মালাই চা আর সিঙ্গারা আনতাছি!' },
      { id: 'refuse_good', label: 'সরি ব্রাদার, আজকা আমাদের সব শেষ!' },
    ],
  },
];

export const DAILY_LESSONS = [
  '১৮ বছরের কম বয়সীদের কাছে সিগারেট বিক্রি করা আইনত দণ্ডনীয়—ছদ্মবেশে আইলেও আইডি চেক কইরা "না" বলবা।',
  'চা খেয়ে পালানো ছদ্মবেশী কাস্টমার দেখলেই ২ সেকেন্ডের মধ্যে "পথ আটকাও!" বাটনে চাপ দিবা!',
  'নেতার হাতে টাকা ও শান্ত চেহারা দেখলে তাকে তাড়াইবা না—ভুল করলে -২০০ পয়েন্ট মাইনাস হইবো!',
  'ভাইরাল ব্লগার, বিদেশি মেহমান ও ব্যস্ত অফিস বস্‌কে দ্রুত ও আন্তরিক সেবা দিলে বিশাল বোনাস পাওয়া যায়।',
];

const STARTER_SEQUENCE_IDS = [
  'good_student_singara',
  'good_office_cha',
  'underage_boy_cig_1',
  'good_para_uncle',
];

const TWIST_RUNNER_IDS = ['twist_runner_office', 'twist_runner_student'];

const NEW_SHOWCASE_IDS = [
  'friendly_neta_bluff',
  'neta_chadabaz_new',
  'viral_food_blogger_new',
  'corporate_boss_new',
  'foreign_tourist_new',
];

/**
 * Unpredictable No-Repeat Encounter Picker:
 * 1. Early turns serve classic starter characters cleanly once each.
 * 2. Every 3-4 customers (`encounterNumber >= 3 && (encounterNumber % 4 === 3 || encounterNumber % 7 === 0)`),
 *    reliably spawns a ছদ্মবেশী টুইস্ট কাস্টমার (Dine-and-Dash 2s QTE)!
 * 3. Smoothly introduces both the Friendly Leader Bluff (cash in pocket!) and Chadabaz Neta plus all personas,
 *    ensuring zero back-to-back repeats (`e.id !== lastEncounterId`).
 */
export function pickEndlessEncounter(
  encounterNumber: number,
  points: number,
  seenEncounterIds: Set<string>,
  lastEncounterId: string | null
): EncounterDef {
  // Phase 1: First 3 turns introduce core customers cleanly
  if (encounterNumber < 3 && points < 200) {
    const nextStarterId = STARTER_SEQUENCE_IDS.find((id) => !seenEncounterIds.has(id));
    if (nextStarterId) {
      const found = ENCOUNTERS_POOL.find((e) => e.id === nextStarterId);
      if (found) return found;
    }
  }

  // Every 3-4 customers: inject a Dine-and-Dash Twist Customer!
  if (encounterNumber >= 3 && (encounterNumber % 4 === 3 || encounterNumber % 7 === 0)) {
    const runners = ENCOUNTERS_POOL.filter(
      (e) => TWIST_RUNNER_IDS.includes(e.id) && e.id !== lastEncounterId
    );
    if (runners.length > 0) {
      return runners[Math.floor(Math.random() * runners.length)];
    }
  }

  // Post-starter pool
  const postStarterPool = ENCOUNTERS_POOL.filter(
    (e) => !e.isStarter && !TWIST_RUNNER_IDS.includes(e.id)
  );

  // Guarantee unseen showcase characters (including Friendly Leader Bluff & Neta Chadabaz) appear promptly
  const unseenShowcase = postStarterPool.filter(
    (e) =>
      NEW_SHOWCASE_IDS.includes(e.id) &&
      !seenEncounterIds.has(e.id) &&
      e.id !== lastEncounterId
  );
  if (unseenShowcase.length > 0) {
    return unseenShowcase[Math.floor(Math.random() * unseenShowcase.length)];
  }

  const nonRepeatingPool = postStarterPool.filter((e) => e.id !== lastEncounterId);
  const candidates = nonRepeatingPool.length > 0 ? nonRepeatingPool : postStarterPool;

  const showcaseCandidates = candidates.filter((e) => NEW_SHOWCASE_IDS.includes(e.id));
  if (showcaseCandidates.length > 0 && Math.random() < 0.65) {
    return showcaseCandidates[Math.floor(Math.random() * showcaseCandidates.length)];
  }

  return candidates[Math.floor(Math.random() * candidates.length)];
}
