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
  // Customer #1 — Hungry Student
  {
    id: 'good_student_singara',
    category: 'good_customer',
    personaType: 'school_kid',
    nameBn: 'রাফি',
    roleLabelBn: 'ক্ষুধার্ত ছাত্র',
    initialExpression: 'neutral',
    initialSpeechBn: 'মামা, পেটে ইঁদুর দৌড়ায়! দুইটা গরম সিঙ্গারা দাও তো!',
    initialVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    mamaCheerfulBn: 'এই নে গরম গরম সিঙ্গারা!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'মামা, তুমি সেরা!',
    successVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    failReactionBn: 'দুরু মামা, আমার লেট হইয়া গেল!',
    failVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    rewardTaka: 30,
    rewardRespect: 25,
    moralLessonBn: 'সততা আর পরিচ্ছন্ন খাবার পরিবেশন করলে ছোট-বড় সবাই মন থেইকা খুশি থাকে।',
    stage1Buttons: [
      { id: 'serve_good', label: 'চা / সিঙ্গারা দাও ✅' },
      { id: 'refuse_good', label: 'পরে আয় ❌' },
    ],
  },

  // Customer #3 — Office Brother ("তানভীর ভাই · অফিস ফেরত ভাই")
  {
    id: 'good_office_cha',
    category: 'good_customer',
    personaType: 'office_worker',
    nameBn: 'তানভীর ভাই',
    roleLabelBn: 'অফিস ফেরত ভাই',
    initialExpression: 'sweating',
    initialSpeechBn: 'মামা, জ্যামে মাথা শেষ! কড়া কইরা এক কাপ দুধ চা দাও তো!',
    initialVoice: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
    mamaCheerfulBn: 'আরে আয় আয় ভাই, বইসা পড়! কড়া কইরা দুধ চা বানাইতাছি!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'আহহ মামা! পুরাই আগুন, জানটা জুড়ায়া গেল রে!',
    successVoice: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
    failReactionBn:
      'আরে কী আজব দোকানদার রে বাবা! নগদ টেকা দিয়া চা খাইতে আইলাম, আর তাড়ায়া দিলো?! আর কোনোদিন আসমু না!',
    failVoice: { rate: '-8%', pitch: '-6%', rateNum: 0.92, pitchNum: 0.94, volume: 0.65 },
    rewardTaka: 35,
    rewardRespect: 25,
    moralLessonBn: 'হাসিমুখে ভালো সেবা দিলে ব্যস্ত শহরের ক্লান্ত মানুষের মনও ভালো হইয়া যায়।',
    stage1Buttons: [
      { id: 'serve_good', label: 'চা / সিঙ্গারা দাও ✅' },
      { id: 'refuse_good', label: 'পরে আয় ❌' },
    ],
  },

  // Customer #3 — Para Uncle ("হাবিব চাচা · মহল্লার মুরুব্বি")
  {
    id: 'good_para_uncle',
    category: 'good_customer',
    personaType: 'para_uncle',
    nameBn: 'হাবিব চাচা',
    roleLabelBn: 'মহল্লার মুরুব্বি',
    initialExpression: 'neutral',
    initialSpeechBn: 'ও দোকানদার, কম চিনির মালাই চা আর গরম পুরি দে তো!',
    initialVoice: { rate: '-15%', pitch: '-25%', rateNum: 0.85, pitchNum: 0.75, volume: 0.65 },
    mamaCheerfulBn: 'আহেন কাকা বসেন! এই নেন আপনার চা—খাইয়া বলেন কেমন হইছে!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'উহুম্ম... স্বাদটা ঠিক আগের মতোই আছে রে!',
    successVoice: { rate: '-15%', pitch: '-25%', rateNum: 0.85, pitchNum: 0.75, volume: 0.65 },
    failReactionBn:
      'এই মিয়া, মুরুব্বির সাথে এই ব্যবহার করলা?! যাও, আর জীবনেও এই দোকানে আসমু না!',
    failVoice: { rate: '-15%', pitch: '-25%', rateNum: 0.85, pitchNum: 0.75, volume: 0.65 },
    rewardTaka: 35,
    rewardRespect: 30,
    moralLessonBn: 'মহল্লার মুরুব্বি আর ভালো খদ্দেরকে সম্মান দিলে দোকানের কদর বাড়ে।',
    stage1Buttons: [
      { id: 'serve_good', label: 'চা / সিঙ্গারা দাও ✅' },
      { id: 'refuse_good', label: 'পরে আয় ❌' },
    ],
  },

  // Rain Customer #1 — Monsoon Tea + Singara
  {
    id: 'rain_customer_1',
    category: 'rain_customer',
    personaType: 'rain_customer',
    nameBn: 'সাকিব ভাই',
    roleLabelBn: 'বৃষ্টিভেজা খদ্দের (২x)',
    initialExpression: 'sweating',
    initialSpeechBn:
      'উফফ মামা! এই ঝুম বৃষ্টিতে এক কাপ আদা-লেবুর রং চা আর গরম সিঙ্গারা না হইলে তো জমবোই না!',
    initialVoice: { rate: '-6%', pitch: '+2%', rateNum: 0.94, pitchNum: 1.02, volume: 0.65 },
    mamaCheerfulBn: 'আরে আয় আয় ভাই, বইসা পড়! কড়া কইরা দুধ চা বানাইতাছি!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'আহহ মামা! পুরাই আগুন, জানটা জুড়ায়া গেল রে!',
    successVoice: { rate: '-6%', pitch: '+2%', rateNum: 0.94, pitchNum: 1.02, volume: 0.65 },
    failReactionBn:
      'আরে কী আজব দোকানদার রে বাবা! নগদ টেকা দিয়া চা খাইতে আইলাম, আর তাড়ায়া দিলো?! আর কোনোদিন আসমু না!',
    failVoice: { rate: '-6%', pitch: '+2%', rateNum: 0.94, pitchNum: 1.02, volume: 0.65 },
    rewardTaka: 40,
    rewardRespect: 45,
    bonusTitleBn: '🌧️ ঝুম বৃষ্টি ২x ডাবল বোনাস!',
    moralLessonBn: 'বৃষ্টির দিনে গরম আদা-লেবুর রং চা ও সিঙ্গারার চাহিদা দ্বিগুণ—সুযোগ বুঝে ভালো সেবা দেও!',
    stage1Buttons: [
      { id: 'serve_good', label: 'রং চা ও সিঙ্গারা দাও ☕' },
      { id: 'refuse_good', label: 'দোকান বন্ধ ❌' },
    ],
  },

  // Rain Customer #2 — Monsoon Customer
  {
    id: 'rain_customer_2',
    category: 'rain_customer',
    personaType: 'rain_customer',
    nameBn: 'জসিম ভাই',
    roleLabelBn: 'বৃষ্টিভেজা পথিক (২x)',
    initialExpression: 'sweating',
    initialSpeechBn:
      'উফফ মামা! এই ঝুম বৃষ্টিতে এক কাপ আদা-লেবুর রং চা আর গরম সিঙ্গারা না হইলে তো জমবোই না!',
    initialVoice: { rate: '-8%', pitch: '-4%', rateNum: 0.92, pitchNum: 0.96, volume: 0.65 },
    mamaCheerfulBn: 'আরে আয় আয় ভাই, বইসা পড়! কড়া কইরা দুধ চা বানাইতাছি!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'আহহ মামা! পুরাই আগুন, জানটা জুড়ায়া গেল রে!',
    successVoice: { rate: '-8%', pitch: '-4%', rateNum: 0.92, pitchNum: 0.96, volume: 0.65 },
    failReactionBn:
      'আরে কী আজব দোকানদার রে বাবা! নগদ টেকা দিয়া চা খাইতে আইলাম, আর তাড়ায়া দিলো?! আর কোনোদিন আসমু না!',
    failVoice: { rate: '-8%', pitch: '-4%', rateNum: 0.92, pitchNum: 0.96, volume: 0.65 },
    rewardTaka: 45,
    rewardRespect: 45,
    bonusTitleBn: '🌧️ ঝুম বৃষ্টি ২x ডাবল বোনাস!',
    moralLessonBn: 'দুঃসময়ে বা ঝুম বৃষ্টিতে মানুষকে গরম চা দিয়ে সাহায্য করলে দ্বিগুণ ভালোবাসা মেলে!',
    stage1Buttons: [
      { id: 'serve_good', label: 'আদা-চা ও সিঙ্গারা দাও ☕' },
      { id: 'refuse_good', label: 'দোকান বন্ধ ❌' },
    ],
  },

  // Trick / Disguised Underage Teen ("তামিম · কাস্টমার")
  {
    id: 'disguised_kid_cig',
    category: 'disguised_underage',
    personaType: 'disguised_kid',
    nameBn: 'তামিম',
    roleLabelBn: 'কাস্টমার',
    initialExpression: 'smug',
    initialSpeechBn: 'মামা... এই যে মামা... আমি তো ভার্সিটিতে পড়ি... জলদি একটা সিগারেট দাও তো!',
    initialVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    mamaAskAgeBn: 'অ্যাঁ?! তুই ভার্সিটিতে পড়স?! চেহারা দেইখা তো মনে হয় এখনো হাফপ্যান্ট পড়স—আইডি কার্ড বাইর কর!',
    mamaAskVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    stage2SpeechBn: 'ইয়ে মানে মামা... আইডি কার্ড তো বাসায় রাইখা আইছি... আসলে আমি ক্লাস নাইনে পড়ি!',
    stage2Voice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    mamaActionShoutBn: 'অ্যাই পিচ্চি! মুখ দিয়া ফিডারের গন্ধ যায় নাই, ভাগ এখান থেইকা!',
    mamaShoutVoice: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
    successReactionBn: 'ওরে বাবারে! মাফ কইরা দাও মামা, আর কোনোদিন আইমু না!',
    successVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    failReactionBn: 'হিহি... আমি তো ক্লাস নাইনে পড়ি!',
    failVoice: { rate: '+2%', pitch: '+38%', rateNum: 1.02, pitchNum: 1.38, volume: 0.65 },
    rewardTaka: 60,
    rewardRespect: 60,
    bonusTitleBn: '+৳৬০ ছদ্মবেশী ধরা বোনাস!',
    moralLessonBn:
      'স্কুল ড্রেস না পরা থাকলেও বয়স সন্দেহ হইলে অবশ্যই আইডি কার্ড চেক করবা—ছোটদের সিগারেট দেওয়া আইনত দণ্ডনীয়!',
    stage1Buttons: [
      { id: 'ask_age', label: 'বয়স ও আইডি চেক করো 🪪' },
      { id: 'sell_underage_bad', label: 'দাও ✅' },
    ],
    stage2Buttons: [
      { id: 'scold_underage_good', label: 'ধমক দিয়া তাড়াও 🚫' },
      { id: 'sell_underage_bad', label: 'আচ্ছা ১টা নিয়া যা 🚬' },
    ],
  },

  // Mischievous School Kid Asking for Cigarette ("দুষ্টু পিচ্চি সাদ · স্কুলের ছাত্র")
  {
    id: 'underage_boy_cig_1',
    category: 'underage_cigarette',
    personaType: 'school_kid',
    nameBn: 'দুষ্টু পিচ্চি সাদ',
    roleLabelBn: 'স্কুলের ছাত্র',
    initialExpression: 'nervous',
    initialSpeechBn: 'মামা... ডানে-বামে কেউ নাই তো? চুপিচুপি একটা সিগারেট দাও না!',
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
    rewardTaka: 50,
    rewardRespect: 50,
    bonusTitleBn: '+৳৫০ ভালো মানুষ বোনাস!',
    moralLessonBn:
      '১৮ বছরের কম বয়সীদের কাছে তামাক ও সিগারেট বিক্রি করা আইনত দণ্ডনীয় এবং স্বাস্থ্যের জন্য মারাত্মক ক্ষতিকর।',
    stage1Buttons: [
      { id: 'ask_age', label: 'বয়স ও আইডি চেক করো 🪪' },
      { id: 'sell_underage_bad', label: 'চুপিচুপি দাও 🚬' },
    ],
    stage2Buttons: [
      { id: 'scold_underage_good', label: 'ধমক দিয়া তাড়াও 🚫' },
      { id: 'sell_underage_bad', label: 'আচ্ছা ১টা নিয়া যা 🚬' },
    ],
  },

  // Group Event — Fatra Gang / Youths
  {
    id: 'gully_gang_baki_1',
    category: 'gully_gang',
    personaType: 'gully_gang',
    nameBn: 'ফাতরা পোলাপাইন গ্যাং',
    roleLabelBn: '৪ জন একসাথে',
    initialExpression: 'smug',
    initialSpeechBn: 'কী অবস্থা মামা, ভালো আছো? চার কাপ চা দাও, টেকা পরে দিমুনে!',
    initialVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    mamaActionShoutBn:
      'ওওও ভাইরে ভাই!!! কাম-কাজ নাই, খালি ফাও খাওয়ার ধান্দা?! নগদ টেকা ছাড়া চা-ও নাই, বিড়িও নাই—ফুট এখান থেইকা!!!',
    mamaShoutVoice: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
    successReactionBn: 'ধুর! চল দোস্ত অন্য দোকানে যাই!',
    successVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    failReactionBn: 'হা হা! ফ্রি চা-সিগারেট পাইয়া গেলাম!',
    failVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    rewardTaka: 60,
    rewardRespect: 55,
    bonusTitleBn: '+৳৬০ বাকি ঠেকানো বোনাস!',
    moralLessonBn:
      'বাকিতে ফাও খাওয়া ফাতরা গ্যাংকে দৃঢ়ভাবে না বললে দোকানের পুঁজি আর সম্মান দুই-ই বাঁচে!',
    stage1Buttons: [
      { id: 'reject_baki_good', label: 'বাকি নাই, ফুট! 🚫' },
      { id: 'give_baki_bad', label: 'দাও ✅' },
    ],
  },

  // Stressed Adult 18+
  {
    id: 'adult_cig_office',
    category: 'adult_cigarette',
    personaType: 'office_worker',
    nameBn: 'করিম ভাই',
    roleLabelBn: 'চাকরিজীবী',
    initialExpression: 'sweating',
    initialSpeechBn: 'মামা, বসের প্যারা আর ভালো লাগে না! একটা চা আর একটা সিগারেট দাও তো!',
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
    rewardTaka: 40,
    rewardRespect: 35,
    moralLessonBn:
      'সন্দেহ হলে সবসময় বয়স ও এনআইডি কার্ড যাচাই করে তবেই ১৮+ পণ্য বিক্রি করবা।',
    stage1Buttons: [
      { id: 'ask_age', label: 'বয়স ও আইডি চেক করো 🪪' },
      { id: 'sell_adult_unverified', label: 'যাচাই ছাড়াই দাও 🚬' },
    ],
    stage2Buttons: [
      { id: 'serve_adult_verified', label: 'দাও ✅' },
      { id: 'refuse_adult_verified', label: 'না দাও ❌' },
    ],
  },

  // Boss Event — Local Chadabaz / Goon
  {
    id: 'chadabaz_boss_1',
    category: 'chadabaz',
    personaType: 'chadabaz',
    nameBn: 'কালা জাহাঙ্গীর',
    roleLabelBn: 'চাঁদাবাজ মাস্তান',
    initialExpression: 'evil_smirk',
    initialSpeechBn:
      'অ্যাই দোকানদার! এই গলিতে ব্যবসা করলে পাঁচশ টেকা চান্দা বাইর কর, নইলে দোকান উল্টায়া দিমু!',
    initialVoice: { rate: '-12%', pitch: '-26%', rateNum: 0.88, pitchNum: 0.74, volume: 0.75 },
    mamaActionShoutBn:
      'চান্দাবাজি করস?! তোর বাপের গলি পাইছস নাকি রে বেয়াদব?! এই নে ঠাস—অহনই ৯৯৯-এ কল দিতাছি!',
    mamaShoutVoice: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
    successReactionBn:
      'ওরে মা গো... উহুহু... গালটা এক্কেরে ফাইট্টা গেল রে ভাই! মাফ কইরা দাও মামা, আর কোনোদিন আসমু না!',
    successVoice: { rate: '-6%', pitch: '+10%', rateNum: 0.94, pitchNum: 1.1, volume: 0.7 },
    failReactionBn: 'হা হা! ভীতু দোকানদার টেকা দিলো!',
    failVoice: { rate: '-12%', pitch: '-26%', rateNum: 0.88, pitchNum: 0.74, volume: 0.75 },
    rewardTaka: 100,
    rewardRespect: 100,
    bonusTitleBn: '+৳১০০ সাহসী নাগরিক বোনাস!',
    moralLessonBn:
      'চাঁদাবাজি বা অন্যায়ের কাছে মাথা নত না কইরা সাহস কইরা ৯৯৯ নম্বরে পুলিশে খবর দেও!',
    stage1Buttons: [
      { id: 'slap_and_call_999', label: 'ঠাস থাপ্পড় ও ৯৯৯ কল ✋🚓' },
      { id: 'pay_chadabaz_bad', label: 'ভয়ে ৫০০ টেকা দাও 💸' },
    ],
  },

  // Genuine Good Food Blogger
  {
    id: 'good_food_blogger',
    category: 'good_blogger',
    personaType: 'good_blogger',
    nameBn: 'রাফসান ফুড ব্লগার',
    roleLabelBn: 'আসল ফুড ব্লগার 📷',
    initialExpression: 'happy',
    initialSpeechBn:
      'হ্যালো গাইজ!!! আজকে চলে আসলাম এক্কেরে নাম্বার ওয়ান মামার দোকানে! মামা, তোমার স্পেশাল চা দাও তো, সাথে গরম গরম একটা সিঙ্গারা!',
    initialVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    mamaCheerfulBn:
      'আরে আসো আসো ভাই! আমার দোকানের স্পেশাল মালাই চা খাইয়া ভিডিও বানাও, পুরাই ভাইরাল হইয়া যাইবো!',
    mamaCheerfulVoice: { rate: '-8%', pitch: '-5%', rateNum: 0.92, pitchNum: 0.95, volume: 0.6 },
    successReactionBn: 'গাইজ, ১০-এ ১০! পুরাই অস্থির চা!',
    successVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    failReactionBn:
      'আরে কী আজব দোকানদার রে বাবা! নগদ টেকা দিয়া চা খাইতে আইলাম, আর তাড়ায়া দিলো?! আর কোনোদিন আসমু না!',
    failVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    rewardTaka: 150,
    rewardRespect: 80,
    bonusTitleBn: '+৳১৫০ ভাইরাল রিভিউ বোনাস!',
    moralLessonBn:
      'আসল ফুড ব্লগাররা নিজে বিল দিয়া সৎভাবে ভালো দোকানের সুনাম ছড়ায়—তাদের আন্তরিক সেবা দিলে ব্যবসা জমে ওঠে!',
    stage1Buttons: [
      { id: 'serve_good', label: 'চা / সিঙ্গারা দাও ✅' },
      { id: 'refuse_good', label: 'পরে আয় ❌' },
    ],
  },

  // Arrogant Freebie-Hunting YouTuber
  {
    id: 'arrogant_youtuber',
    category: 'arrogant_youtuber',
    personaType: 'arrogant_youtuber',
    nameBn: 'ভাবুক সাকিব টিউব',
    roleLabelBn: 'ফাও ইউটিউবার 📱',
    initialExpression: 'smug',
    initialSpeechBn:
      'আরে মামা, আমার তো মিলিয়ন মিলিয়ন সাবস্ক্রাইবার! ভাইরাল হইতে চাইলে আগে টেকা দাও!',
    initialVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    mamaActionShoutBn:
      'অ্যাই নবাবজাদা!!! তোর মিলিয়ন সাবস্ক্রাইবার তুই ধুইয়া পানি খা! নগদ টেকা ছাড়া ফাও চা নাই—ভাগ এখান থেইকা!!!',
    mamaShoutVoice: { rate: '-2%', pitch: '-22%', rateNum: 0.98, pitchNum: 0.78, volume: 0.85 },
    successReactionBn: 'ক্যামেরা বন্ধ কর, পুরা রোস্ট হইছি!',
    successVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    failReactionBn: 'হা হা! ফাও চা মাইরা দিলাম গাইজ!',
    failVoice: { rate: '+2%', pitch: '+15%', rateNum: 1.02, pitchNum: 1.15, volume: 0.65 },
    rewardTaka: 0,
    rewardRespect: 70,
    bonusTitleBn: '⭐+৭০ আত্মসম্মান বোনাস!',
    moralLessonBn:
      'ফলোয়ার বা সাবস্ক্রাইবারের ভাব দেখাইয়া ফাও খাইতে চাইলে মাথা নত করবা না—সৎ ব্যবসার সম্মান সবার আগে!',
    stage1Buttons: [
      { id: 'reject_baki_good', label: 'ফাও নাই, ফুট! 🚫' },
      { id: 'give_baki_bad', label: 'দাও ✅' },
    ],
  },
];

export const DAILY_LESSONS = [
  '১৮ বছরের কম বয়সীদের কাছে সিগারেট বিক্রি করা আইনত দণ্ডনীয়—ছদ্মবেশে আইলেও আইডি চেক কইরা "না" বলবা।',
  'বাকিতে ফাও খাওয়া ফাতরা পোলাপাইনকে নগদ ছাড়া কিছু দিবা না।',
  'চাঁদাবাজ বা মাস্তান ভয় দেখাইলে টেকা না দিয়া ৯৯৯ নম্বরে পুলিশকে কল করবা।',
  'বয়স যাচাই ও এনআইডি কার্ড না দেইখা কখনোই ১৮+ পণ্য বিক্রি করবা না।',
];

/**
 * True Random Shuffle Encounter Picker:
 * - Never uses a fixed predictable sequence — picks randomly from the entire character pool from turn 1.
 * - Guarantees the exact same character never repeats twice in a row (`e.id !== lastEncounterId`).
 * - During Monsoon Rain (`isRaining`), boosts rain-soaked double-bonus customers while keeping all characters possible.
 */
export function pickEndlessEncounter(
  _encounterNumber: number,
  isRaining: boolean,
  rainJustStarted: boolean,
  lastEncounterId: string | null
): EncounterDef {
  const candidates = ENCOUNTERS_POOL.filter((e) => e.id !== lastEncounterId);
  const pool = candidates.length > 0 ? candidates : ENCOUNTERS_POOL;

  if (rainJustStarted) {
    const rainPool = pool.filter((e) => e.category === 'rain_customer');
    if (rainPool.length > 0) {
      return rainPool[Math.floor(Math.random() * rainPool.length)];
    }
  }

  if (isRaining && Math.random() < 0.45) {
    const rainPool = pool.filter((e) => e.category === 'rain_customer');
    if (rainPool.length > 0) {
      return rainPool[Math.floor(Math.random() * rainPool.length)];
    }
  }

  return pool[Math.floor(Math.random() * pool.length)];
}
