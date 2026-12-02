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

  // Customer #2 — Office Brother (Starter)
  {
    id: 'good_office_cha',
    category: 'good_customer',
    personaType: 'office_worker',
    isStarter: true,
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

  // Customer #3 — Para Uncle (Starter)
  {
    id: 'good_para_uncle',
    category: 'good_customer',
    personaType: 'para_uncle',
    isStarter: true,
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

  // Mischievous School Kid Asking for Cigarette (Starter)
  {
    id: 'underage_boy_cig_1',
    category: 'underage_cigarette',
    personaType: 'school_kid',
    isStarter: true,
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

  // Group Event — Fatra Gang / Youths (Starter)
  {
    id: 'gully_gang_baki_1',
    category: 'gully_gang',
    personaType: 'gully_gang',
    isStarter: true,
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
    rewardTaka: 45,
    rewardRespect: 40,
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

  // =========================================================================
  // NEW PROGRESSIVE CHARACTERS (4 Distinct High-Detail Personas & Voice Packs)
  // =========================================================================

  // ক) ভাইরাল ফুড ব্লগার (Viral Food Blogger)
  {
    id: 'viral_food_blogger_new',
    category: 'viral_food_blogger',
    personaType: 'viral_food_blogger',
    nameBn: 'রাফসান ভাইরাল ব্লগার',
    roleLabelBn: 'ভাইরাল ফুড ব্লগার 🎙️',
    initialExpression: 'happy',
    initialSpeechBn:
      'হ্যালো গাইজ! চলে আসলাম ঢাকার সবচেয়ে জনপ্রিয় মামার টং দোকানে! মামা, তাড়াতাড়ি তোমার স্পেশাল দুধ চা আর গরম সিঙ্গারা দাও তো, লাইভ রিভিউ দেই!',
    initialVoice: { rate: '+4%', pitch: '+14%', rateNum: 1.04, pitchNum: 1.14, volume: 0.72 },
    mamaArrivalBn:
      'আরে ভাই ক্যামেরা অন রাখো! এক্কেরে খাঁটি মালাই দেওয়া দুধ চা আর মচমচে সিঙ্গারা বানাইতাছি, ভিডিও পুরাই ভাইরাল হইয়া যাইবো!',
    mamaCheerfulVoice: { rate: '-6%', pitch: '-4%', rateNum: 0.94, pitchNum: 0.96, volume: 0.75 },
    successReactionBn:
      'ওয়াও মামা! চা আর সিঙ্গারার স্বাদ এক্কেরে ফাটাফাটি—১০-এ ১০ দিলাম, গাইজ সবাই এই দোকানে আসবা!',
    successVoice: { rate: '+4%', pitch: '+14%', rateNum: 1.04, pitchNum: 1.14, volume: 0.72 },
    mamaCheerfulBn:
      'দেখলা তো ভাই! মামার হাতের জাদুই আলাদা—সবার সাথে ভিডিওটা শেয়ার কইরা দিও!',
    failReactionBn:
      'কী আজব ব্যবহার মামা! লাইভ দর্শকদের সামনে এমন করলা?! আমি তো নেগেটিভ রিভিউ দিলাম!',
    failVoice: { rate: '+4%', pitch: '+10%', rateNum: 1.04, pitchNum: 1.1, volume: 0.72 },
    mamaFailShoutBn:
      'হায় হায়! ভাইরাল ফুড ব্লগারটারে ভুল কইরা চটায়া দিলাম রে—আজকা তো দোকানের বদনাম হইয়া যাইবো!',
    arrivalVoiceBaseName: 'blogger_order',
    mamaArrivalVoiceBaseName: 'mama_blogger_1',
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
      { id: 'serve_good', label: 'স্পেশাল চা ও সিঙ্গারা দাও ☕' },
      { id: 'refuse_good', label: 'সময় নাই, পরে আয় ❌' },
    ],
  },

  // খ) চাঁদাবাজ পলিটিক্যাল নেতা (Political Neta Chadabaz — Fixed Left/Right Buttons)
  {
    id: 'neta_chadabaz_new',
    category: 'neta_chadabaz',
    personaType: 'neta_chadabaz',
    fixedButtonOrder: true,
    nameBn: 'কাউন্সিলর বাদশা ভাই',
    roleLabelBn: 'চাঁদাবাজ পলিটিক্যাল নেতা 🕶️',
    initialExpression: 'evil_smirk',
    initialSpeechBn:
      'অ্যাই চা-ওয়ালা! এলাকায় ব্যবসা করস, আমাদের চিনস না?! জলদি দুই কাপ চা দে আর ৫০০ টাকা চাঁদা বাইর কর!',
    initialVoice: { rate: '-10%', pitch: '-20%', rateNum: 0.9, pitchNum: 0.8, volume: 0.78 },
    mamaActionShoutBn:
      'আচ্ছা নেতা ভাই, ঝামেলা কইরেন না—এই নেন গরম চা আর চাঁদার টাকাটা ধরেন!',
    mamaShoutVoice: { rate: '-6%', pitch: '-8%', rateNum: 0.94, pitchNum: 0.92, volume: 0.75 },
    mamaCheerfulBn:
      'অ্যাই নেতাগিরি অন্য জায়গায় গিয়া দেখান! সৎ ব্যবসা করি, এক টাকাও চাঁদা দিমু না—এখান থেইকা ফুটেন!',
    mamaCheerfulVoice: { rate: '-2%', pitch: '-18%', rateNum: 0.98, pitchNum: 0.82, volume: 0.85 },
    successReactionBn:
      'অ্যাঁ?! এত বড় গলা?! আচ্ছা আজকে যাইতাছি, পরে দেইখা নিমু!',
    successVoice: { rate: '-4%', pitch: '+6%', rateNum: 0.96, pitchNum: 1.06, volume: 0.72 },
    failReactionBn:
      'হুম! এই তো বুদ্ধিমানের মতো কাজ করলি—ঠিকমতো ব্যবসা কর!',
    failVoice: { rate: '-10%', pitch: '-18%', rateNum: 0.9, pitchNum: 0.82, volume: 0.75 },
    arrivalVoiceBaseName: 'neta_threat',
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
      { id: 'pay_neta_chadabaz', label: 'চা ও চাঁদা দিয়ে দাও' },
      { id: 'brave_reject_neta', label: 'কড়া জবাব দিয়ে তাড়িয়ে দাও' },
    ],
  },

  // গ) তাড়াহুড়োয় থাকা কর্পোরেট অফিস বস্ (Corporate Office Boss — Shorter Patience Timer!)
  {
    id: 'corporate_boss_new',
    category: 'corporate_boss',
    personaType: 'corporate_boss',
    patienceModifierSec: -1.0,
    nameBn: 'আরিফ সাহেব',
    roleLabelBn: 'কর্পোরেট অফিস বস্ 💼',
    initialExpression: 'sweating',
    initialSpeechBn:
      'হ্যালো মামা, আমার জরুরি মিটিংয়ের আর ৫ মিনিট বাকি! একদম টাইম নাই—জলদি এক কাপ কড়া লিকার চা দাও তো!',
    initialVoice: { rate: '+6%', pitch: '-6%', rateNum: 1.06, pitchNum: 0.94, volume: 0.72 },
    mamaArrivalBn:
      'জ্বি স্যার, এক সেকেন্ড! এক্কেরে ফাস্ট ক্লাস কড়া লিকার চা বানাইয়া দিতাছি!',
    mamaCheerfulVoice: { rate: '-4%', pitch: '-4%', rateNum: 0.96, pitchNum: 0.96, volume: 0.75 },
    successReactionBn:
      'সুপার ফাস্ট সার্ভিস! দারুণ চা মামা—মিটিংয়ের আগে মাথাটা ক্লিয়ার হইয়া গেল!',
    successVoice: { rate: '+4%', pitch: '-4%', rateNum: 1.04, pitchNum: 0.96, volume: 0.72 },
    mamaCheerfulBn:
      'থ্যাঙ্ক ইউ স্যার! সময়মতো মিটিংয়ে যান, আবার আসবেন!',
    failReactionBn:
      'এত দেরি করলে মানুষ চা খাইবো কেমনে?! আমার পুরা মিটিংটাই মিস হইয়া গেল!',
    failVoice: { rate: '+5%', pitch: '-10%', rateNum: 1.05, pitchNum: 0.9, volume: 0.75 },
    mamaFailShoutBn:
      'আরে ইশ! ব্যস্ত অফিস বস্‌টা মেজাজ খারাপ কইরা চইলা গেল রে—আরও জলদি হাত চালান লাগতো!',
    arrivalVoiceBaseName: 'boss_order',
    mamaArrivalVoiceBaseName: 'mama_boss_1',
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
      { id: 'serve_good', label: 'জলদি কড়া চা দাও ⚡☕' },
      { id: 'refuse_good', label: 'দেরি হইবো ❌' },
    ],
  },

  // ঘ) বিদেশি ট্যুরিস্ট (Foreign Tourist — Extra Tip!)
  {
    id: 'foreign_tourist_new',
    category: 'foreign_tourist',
    personaType: 'foreign_tourist',
    nameBn: 'অ্যালেক্স (ট্যুরিস্ট)',
    roleLabelBn: 'বিদেশি মেহমান 🎒',
    initialExpression: 'happy',
    initialSpeechBn:
      'হ্যালো ব্রাদার! ঢাকা ইজ সো বিউটিফুল! আই ওয়ান্ট টু ট্রাই ইউর ফেমাস মালাই চা অ্যান্ড সিঙ্গারা প্লিজ!',
    initialVoice: { rate: '-4%', pitch: '+6%', rateNum: 0.96, pitchNum: 1.06, volume: 0.72 },
    mamaArrivalBn:
      'ওয়েলকাম টু বাংলাদেশ স্যার! বসো বসো, স্পেশাল মালাই চা আর গরম সিঙ্গারা দিতাছি!',
    mamaCheerfulVoice: { rate: '-6%', pitch: '-4%', rateNum: 0.94, pitchNum: 0.96, volume: 0.75 },
    successReactionBn:
      'ওহ মাই গড! দিস টি ইজ আমেজিং! হিয়ার ইজ অ্যান এক্সট্রা টিপ ফর ইউ, থ্যাঙ্ক ইউ মামা!',
    successVoice: { rate: '-2%', pitch: '+8%', rateNum: 0.98, pitchNum: 1.08, volume: 0.72 },
    mamaCheerfulBn:
      'থ্যাঙ্ক ইউ ভেরি মাচ স্যার! বিদেশি মেহমান খুশি মানেই আমাদের দোকানের গর্ব!',
    failReactionBn:
      'ওহ নো! সো ব্যাড এক্সপেরিয়েন্স... আই অ্যাম ভেরি ডিসঅ্যাপয়েন্টেড!',
    failVoice: { rate: '-6%', pitch: '-4%', rateNum: 0.94, pitchNum: 0.96, volume: 0.72 },
    mamaFailShoutBn:
      'হায় হায়! বিদেশি মেহমানটারে ফিরায়া দিয়া দেশের মানসম্মান ডুবায়া দিলাম রে!',
    arrivalVoiceBaseName: 'tourist_order',
    mamaArrivalVoiceBaseName: 'mama_tourist_1',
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
      { id: 'serve_good', label: 'মালাই চা ও সিঙ্গারা দাও ☕' },
      { id: 'refuse_good', label: 'হবে না ❌' },
    ],
  },
];

export const DAILY_LESSONS = [
  '১৮ বছরের কম বয়সীদের কাছে সিগারেট বিক্রি করা আইনত দণ্ডনীয়—ছদ্মবেশে আইলেও আইডি চেক কইরা "না" বলবা।',
  'বাকিতে ফাও খাওয়া ফাতরা পোলাপাইনকে নগদ ছাড়া কিছু দিবা না।',
  'চাঁদাবাজ মাস্তান বা নেতা ভয় দেখাইলে মাথা নত না কইরা কড়া জবাব ও ৯৯৯ নম্বরে পুলিশে কল করবা।',
  'ভাইরাল ব্লগার, বিদেশি মেহমান ও ব্যস্ত অফিস বস্‌কে দ্রুত ও আন্তরিক সেবা দিলে বিশাল বোনাস পাওয়া যায়।',
];

const STARTER_SEQUENCE_IDS = [
  'good_student_singara',
  'good_office_cha',
  'underage_boy_cig_1',
  'good_para_uncle',
  'gully_gang_baki_1',
];

const NEW_CHARACTER_IDS = [
  'viral_food_blogger_new',
  'neta_chadabaz_new',
  'corporate_boss_new',
  'foreign_tourist_new',
];

/**
 * Progressive No-Repeat Encounter Picker:
 * 1. Early turns serve classic starter characters cleanly once each (NEVER repeats starters after completion).
 * 2. Once starters finish (or score climbs), seamlessly introduces all 4 new progressive characters
 *    (Viral Food Blogger, Political Neta Chadabaz, Corporate Boss, Foreign Tourist) alongside trickier challenges,
 *    ensuring zero back-to-back repeats (`e.id !== lastEncounterId`).
 */
export function pickEndlessEncounter(
  encounterNumber: number,
  points: number,
  seenEncounterIds: Set<string>,
  lastEncounterId: string | null
): EncounterDef {
  // Phase 1: Serve unseen starter characters sequentially in early turns (never repeat any starter)
  if (encounterNumber < STARTER_SEQUENCE_IDS.length && points < 200) {
    const nextStarterId = STARTER_SEQUENCE_IDS.find((id) => !seenEncounterIds.has(id));
    if (nextStarterId) {
      const found = ENCOUNTERS_POOL.find((e) => e.id === nextStarterId);
      if (found) return found;
    }
  }

  // Phase 2: Post-starter progressive pool (excludes all starters so starters NEVER repeat)
  const postStarterPool = ENCOUNTERS_POOL.filter((e) => !e.isStarter);

  // Guarantee player meets every one of the 4 new characters promptly before randomizing
  const unseenNew = postStarterPool.filter(
    (e) => NEW_CHARACTER_IDS.includes(e.id) && !seenEncounterIds.has(e.id) && e.id !== lastEncounterId
  );
  if (unseenNew.length > 0) {
    return unseenNew[Math.floor(Math.random() * unseenNew.length)];
  }

  // Otherwise pick randomly from post-starter pool (weighted slightly toward the 4 new showcase characters)
  const nonRepeatingPool = postStarterPool.filter((e) => e.id !== lastEncounterId);
  const candidates = nonRepeatingPool.length > 0 ? nonRepeatingPool : postStarterPool;

  const newCharsOnly = candidates.filter((e) => NEW_CHARACTER_IDS.includes(e.id));
  if (newCharsOnly.length > 0 && Math.random() < 0.68) {
    return newCharsOnly[Math.floor(Math.random() * newCharsOnly.length)];
  }

  return candidates[Math.floor(Math.random() * candidates.length)];
}
