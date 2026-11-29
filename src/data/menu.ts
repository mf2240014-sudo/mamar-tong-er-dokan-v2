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
  // Customer #1 — Tired Hardworking Rickshaw Puller (Natural তুমি/তুই Street Bengali)
  {
    id: 'good_tired_adult_cha',
    category: 'good_customer',
    personaType: 'rickshaw_puller',
    nameBn: 'রফিক ভাই',
    roleLabelBn: 'পরিশ্রমী রিকশাচালক',
    initialExpression: 'sweating',
    initialSpeechBn: 'উফফ মামা! রিকশা টানতে টানতে জান শ্যাষ—কড়া দুধ চা দে তো!',
    initialVoice: { rate: '-10%', pitch: '-4Hz' },
    mamaCheerfulBn: 'আয় ভাই, কড়া দুধ চা দিতাছি!',
    mamaCheerfulVoice: { rate: '-10%', pitch: '+2Hz' },
    successReactionBn: 'আহহ মামা, পুরাই আগুন!',
    successVoice: { rate: '-10%', pitch: '+2Hz' },
    failReactionBn: 'রিকশা টাইনা আইলাম আর ফিরায়া দিলি?!',
    failVoice: { rate: '-10%', pitch: '-4Hz' },
    rewardTaka: 30,
    rewardRespect: 25,
    moralLessonBn: 'পরিশ্রমী মানুষের লগে হাসিমুখে ব্যবহার করলে দোকানের সুনাম আর বরকত দুই-ই বাড়ে।',
    stage1Buttons: [
      { id: 'serve_good', label: 'চা / সিঙ্গারা দাও ✅' },
      { id: 'refuse_good', label: 'পরে আয় ❌' },
    ],
  },

  // Customer #2 — Hungry Friend
  {
    id: 'good_student_singara',
    category: 'good_customer',
    personaType: 'school_kid',
    nameBn: 'রাফি',
    roleLabelBn: 'ক্ষুধার্ত দোস্ত',
    initialExpression: 'neutral',
    initialSpeechBn: 'ও মামা, পেটে ইঁদুর দৌড়ায়! দুইটা গরম সিঙ্গারা দে তো!',
    initialVoice: { rate: '-10%', pitch: '+6Hz' },
    mamaCheerfulBn: 'এই নে দোস্ত, গরম সিঙ্গারা!',
    mamaCheerfulVoice: { rate: '-10%', pitch: '+2Hz' },
    successReactionBn: 'জোস মামা! কলিজা ঠান্ডা!',
    successVoice: { rate: '-10%', pitch: '+8Hz' },
    failReactionBn: 'ইশ! টিফিনের টাইম শ্যাষ!',
    failVoice: { rate: '-10%', pitch: '+4Hz' },
    rewardTaka: 30,
    rewardRespect: 25,
    moralLessonBn: 'সততা আর পরিচ্ছন্ন খাবার পরিবেশন করলে ছোট-বড় সবাই মন থেইকা খুশি থাকে।',
    stage1Buttons: [
      { id: 'serve_good', label: 'চা / সিঙ্গারা দাও ✅' },
      { id: 'refuse_good', label: 'পরে আয় ❌' },
    ],
  },

  // Customer #3 — Office Brother
  {
    id: 'good_office_cha',
    category: 'good_customer',
    personaType: 'office_worker',
    nameBn: 'তানভীর ভাই',
    roleLabelBn: 'অফিস ফেরত ভাই',
    initialExpression: 'sweating',
    initialSpeechBn: 'মামা, জ্যামে মাথা শেষ! কড়া এক কাপ দুধ চা দে তো!',
    initialVoice: { rate: '-10%', pitch: '-2Hz' },
    mamaCheerfulBn: 'এই নে ভাই, কড়া দুধ চা!',
    mamaCheerfulVoice: { rate: '-10%', pitch: '+2Hz' },
    successReactionBn: 'আহহ মামা, পুরাই আগুন!',
    successVoice: { rate: '-10%', pitch: '+2Hz' },
    failReactionBn: 'জ্যাম ঠেইলা আইলাম আর চা দিলি না?!',
    failVoice: { rate: '-10%', pitch: '-2Hz' },
    rewardTaka: 35,
    rewardRespect: 25,
    moralLessonBn: 'হাসিমুখে ভালো সেবা দিলে ব্যস্ত শহরের ক্লান্ত মানুষের মনও ভালো হইয়া যায়।',
    stage1Buttons: [
      { id: 'serve_good', label: 'চা / সিঙ্গারা দাও ✅' },
      { id: 'refuse_good', label: 'পরে আয় ❌' },
    ],
  },

  // Customer #4 — Para Uncle
  {
    id: 'good_para_uncle',
    category: 'good_customer',
    personaType: 'para_uncle',
    nameBn: 'হাবিব চাচা',
    roleLabelBn: 'মহল্লার মুরুব্বি',
    initialExpression: 'neutral',
    initialSpeechBn: 'ও মামা, কম চিনির মালাই চা আর গরম পুরি দে তো!',
    initialVoice: { rate: '-10%', pitch: '-6Hz' },
    mamaCheerfulBn: 'আয় চাচা, গরম মালাই চা দিতাছি!',
    mamaCheerfulVoice: { rate: '-10%', pitch: '+2Hz' },
    successReactionBn: 'বাঃ বাঃ, হাতের জাদু আছে!',
    successVoice: { rate: '-10%', pitch: '-3Hz' },
    failReactionBn: 'খদ্দের ফিরায়া দিলি ক্যা মামা?!',
    failVoice: { rate: '-10%', pitch: '-5Hz' },
    rewardTaka: 35,
    rewardRespect: 30,
    moralLessonBn: 'মহল্লার মুরুব্বি আর ভালো খদ্দেরকে সম্মান দিলে দোকানের কদর বাড়ে।',
    stage1Buttons: [
      { id: 'serve_good', label: 'চা / সিঙ্গারা দাও ✅' },
      { id: 'refuse_good', label: 'পরে আয় ❌' },
    ],
  },

  // Rain Customer #1 — Monsoon Ginger-Lemon Tea + Singara (2x Double Taka Bonus!)
  {
    id: 'rain_customer_1',
    category: 'rain_customer',
    personaType: 'rain_customer',
    nameBn: 'সাকিব ভাই',
    roleLabelBn: 'বৃষ্টিভেজা খদ্দের (২x)',
    initialExpression: 'sweating',
    initialSpeechBn: 'মামা, ঝুম বৃষ্টিতে আদা-লেবুর রং চা আর সিঙ্গারা দে তো!',
    initialVoice: { rate: '-10%', pitch: '+1Hz' },
    mamaCheerfulBn: 'আয় ভাই, গরম আদা-চা আর সিঙ্গারা!',
    mamaCheerfulVoice: { rate: '-10%', pitch: '+3Hz' },
    successReactionBn: 'উফফ, জান ফিরে পাইলাম রে!',
    successVoice: { rate: '-10%', pitch: '+4Hz' },
    failReactionBn: 'এই বৃষ্টিতে ভিজতে ভিজতে যাইতে হইলো!',
    failVoice: { rate: '-10%', pitch: '-3Hz' },
    rewardTaka: 40,
    rewardRespect: 45,
    bonusTitleBn: '🌧️ ঝুম বৃষ্টি ২x ডাবল বোনাস!',
    moralLessonBn: 'বৃষ্টির দিনে গরম আদা-লেবুর রং চা ও সিঙ্গারার চাহিদা দ্বিগুণ—সুযোগ বুঝে ভালো সেবা দেও!',
    stage1Buttons: [
      { id: 'serve_good', label: 'আদা-চা ও সিঙ্গারা দাও ☕' },
      { id: 'refuse_good', label: 'দোকান বন্ধ ❌' },
    ],
  },

  // Rain Customer #2 — Monsoon Rickshaw Puller (2x Double Taka Bonus!)
  {
    id: 'rain_customer_2',
    category: 'rain_customer',
    personaType: 'rain_customer',
    nameBn: 'জসিম ভাই',
    roleLabelBn: 'বৃষ্টিভেজা পথিক (২x)',
    initialExpression: 'sweating',
    initialSpeechBn: 'মামা, বৃষ্টিতে ভিজছি—গরম আদা-লেবুর চা আর সিঙ্গারা দে তো!',
    initialVoice: { rate: '-10%', pitch: '-3Hz' },
    mamaCheerfulBn: 'এই নে ভাই, গরম আদা-লেবুর চা!',
    mamaCheerfulVoice: { rate: '-10%', pitch: '+2Hz' },
    successReactionBn: 'জিন্দাবাদ! সন্ধ্যাটা জইমা গেল!',
    successVoice: { rate: '-10%', pitch: '+2Hz' },
    failReactionBn: 'বৃষ্টিতে দাঁড়ায়া থাইকাও চা পাইলাম না?!',
    failVoice: { rate: '-10%', pitch: '-4Hz' },
    rewardTaka: 45,
    rewardRespect: 45,
    bonusTitleBn: '🌧️ ঝুম বৃষ্টি ২x ডাবল বোনাস!',
    moralLessonBn: 'দুঃসময়ে বা ঝুম বৃষ্টিতে মানুষকে গরম চা দিয়ে সাহায্য করলে দ্বিগুণ ভালোবাসা মেলে!',
    stage1Buttons: [
      { id: 'serve_good', label: 'আদা-চা ও সিঙ্গারা দাও ☕' },
      { id: 'refuse_good', label: 'দোকান বন্ধ ❌' },
    ],
  },

  // Trick / Disguised Underage Customer (ছদ্মবেশী কিশোর — Brain Challenge!)
  {
    id: 'disguised_kid_cig',
    category: 'disguised_underage',
    personaType: 'disguised_kid',
    nameBn: 'তামিম',
    roleLabelBn: 'কাস্টমার',
    initialExpression: 'smug',
    initialSpeechBn: 'মামা, আমি ভার্সিটিতে পড়ি—জলদি একটা সিগারেট দাও তো!',
    initialVoice: { rate: '-10%', pitch: '+9Hz' },
    mamaAskAgeBn: 'দাড়ি-গোঁফ তো নাই—আইডি কার্ড দেখা!',
    mamaAskVoice: { rate: '-10%', pitch: '-2Hz' },
    stage2SpeechBn: 'ইয়ে মানে... আইডি বাসায় রাইখা আইছি, ক্লাস নাইনে পড়ি!',
    stage2Voice: { rate: '-10%', pitch: '+15Hz' },
    mamaActionShoutBn: 'হারামজাদা পিচ্চি! ভাগ এখান থেইকা!',
    mamaShoutVoice: { rate: '-10%', pitch: '-1Hz' },
    successReactionBn: 'ওরে বাবারে! আব্বুরে কইস না মামা!',
    successVoice: { rate: '-10%', pitch: '+17Hz' },
    failReactionBn: 'হিহি... আমি তো ক্লাস নাইনে পড়ি!',
    failVoice: { rate: '-10%', pitch: '+13Hz' },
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

  // Mischievous School Kid Asking for Cigarette
  {
    id: 'underage_boy_cig_1',
    category: 'underage_cigarette',
    personaType: 'school_kid',
    nameBn: 'দুষ্টু পিচ্চি সাদ',
    roleLabelBn: 'স্কুলের ছাত্র',
    initialExpression: 'nervous',
    initialSpeechBn: 'মামা... কেউ নাই তো? চুপিচুপি একটা সিগারেট দে না!',
    initialVoice: { rate: '-10%', pitch: '+14Hz' },
    mamaAskAgeBn: 'অ্যাই পিচ্চি, তোর বয়স কি আঠারো হইছে?! আইডি দেখা!',
    mamaAskVoice: { rate: '-10%', pitch: '-3Hz' },
    stage2SpeechBn: 'ইয়ে মানে... বড় ভাইয়ের লাইগা নিতাছি, ক্লাস এইটে পড়ি!',
    stage2Voice: { rate: '-10%', pitch: '+16Hz' },
    mamaActionShoutBn: 'হারামজাদা পিচ্চি! যা ভাগ এখান থেইকা!',
    mamaShoutVoice: { rate: '-10%', pitch: '-1Hz' },
    successReactionBn: 'মাফ কইরা দে মামা, আর আইমু না!',
    successVoice: { rate: '-10%', pitch: '+18Hz' },
    failReactionBn: 'হিহি... মামা তো কিচ্ছুই বুঝলো না!',
    failVoice: { rate: '-10%', pitch: '+14Hz' },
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

  // Group Event — এলাকার ফাতরা পোলাপাইন (Gully Gang)
  {
    id: 'gully_gang_baki_1',
    category: 'gully_gang',
    personaType: 'gully_gang',
    nameBn: 'ফাতরা পোলাপাইন গ্যাং',
    roleLabelBn: '৪ জন একসাথে',
    initialExpression: 'smug',
    initialSpeechBn: 'মামা, চার কাপ চা আর সিগারেট দে—টেকা পরে দিমুনে!',
    initialVoice: { rate: '-10%', pitch: '+3Hz' },
    mamaActionShoutBn: 'নগদ টেকা ছাড়া চা-ও নাই, বিড়িও নাই—ফুট!',
    mamaShoutVoice: { rate: '-10%', pitch: '-2Hz' },
    successReactionBn: 'ধুর, চল দোস্ত অন্য দোকানে যাই!',
    successVoice: { rate: '-10%', pitch: '+2Hz' },
    failReactionBn: 'হা হা! ফ্রি চা-সিগারেট পাইয়া গেলাম!',
    failVoice: { rate: '-10%', pitch: '+6Hz' },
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
    initialSpeechBn: 'মামা, বসের প্যারায় মাথা হ্যাং! একটা সিগারেট আর চা দে!',
    initialVoice: { rate: '-10%', pitch: '-4Hz' },
    mamaAskAgeBn: 'বয়স কি আঠারো পার হইছে?! আইডি দেখা!',
    mamaAskVoice: { rate: '-10%', pitch: '-3Hz' },
    stage2SpeechBn: 'আরে মামা, বয়স আটাশ পার হইছে—এই নে এনআইডি কার্ড!',
    stage2Voice: { rate: '-10%', pitch: '+2Hz' },
    mamaCheerfulBn: 'বাহ, আইডি ঠিক আছে!',
    mamaCheerfulVoice: { rate: '-10%', pitch: '+1Hz' },
    successReactionBn: 'শুকরিয়া মামা, জান বাঁচাইলি!',
    successVoice: { rate: '-10%', pitch: '+2Hz' },
    failReactionBn: 'আইডি ছাড়াই বেচা ঠিক না মামা!',
    failVoice: { rate: '-10%', pitch: '-2Hz' },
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
      { id: 'tea_only_adult', label: 'শুধু লাল চা দাও ☕' },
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
    initialSpeechBn: 'অ্যাই দোকানদার! গলিতে থাকলে পাঁচশ চান্দা দে—জলদি!',
    initialVoice: { rate: '-10%', pitch: '-14Hz' },
    mamaActionShoutBn:
      'চান্দাবাজি করস?! তোর বাপের গলি পাইছস নাকি রে বেয়াদব?! এই নে ঠাস—অহনই নয় নয় নয়-এ কল দিতাছি!',
    mamaShoutVoice: { rate: '-10%', pitch: '+0Hz' },
    successReactionBn: 'ওরে মা গো! গালটা ফাইট্টা গেল রে ভাই, মাফ কইরা দে!',
    successVoice: { rate: '-10%', pitch: '+5Hz' },
    failReactionBn: 'হা হা! ভীতু দোকানদার!',
    failVoice: { rate: '-10%', pitch: '-10Hz' },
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

  // Genuine Good Food Blogger (আসল ফুড ব্লগার)
  {
    id: 'good_food_blogger',
    category: 'good_blogger',
    personaType: 'good_blogger',
    nameBn: 'রাফসান ফুড ব্লগার',
    roleLabelBn: 'আসল ফুড ব্লগার 📷',
    initialExpression: 'happy',
    initialSpeechBn: 'হ্যালো গাইজ! মামা, স্পেশাল মালাই চা আর সিঙ্গারা দাও—বিল দিতাছি!',
    initialVoice: { rate: '-10%', pitch: '+4Hz' },
    mamaCheerfulBn: 'আয় ভাই, স্পেশাল মালাই চা আর সিঙ্গারা!',
    mamaCheerfulVoice: { rate: '-10%', pitch: '+2Hz' },
    successReactionBn: 'গাইজ, ১০-এ ১০! পুরাই অস্থির!',
    successVoice: { rate: '-10%', pitch: '+5Hz' },
    failReactionBn: 'ক্যামেরা অন রাইখাই ফিরায়া দিলা?!',
    failVoice: { rate: '-10%', pitch: '-2Hz' },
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

  // Arrogant Freebie-Hunting YouTuber (ভাব নেওয়া ফাও ইউটিউবার)
  {
    id: 'arrogant_youtuber',
    category: 'arrogant_youtuber',
    personaType: 'arrogant_youtuber',
    nameBn: 'ভাবুক সাকিব টিউব',
    roleLabelBn: 'ফাও ইউটিউবার 📱',
    initialExpression: 'smug',
    initialSpeechBn: 'অ্যাই মামা, আমার মিলিয়ন মিলিয়ন সাবস্ক্রাইবার! ভাইরাল হইতে চাইলে টেকা দে!',
    initialVoice: { rate: '-10%', pitch: '+3Hz' },
    mamaActionShoutBn: 'নগদ ছাড়া ফাও চা নাই—ভাগ এখান থেইকা!',
    mamaShoutVoice: { rate: '-10%', pitch: '-2Hz' },
    successReactionBn: 'ক্যামেরা বন্ধ কর, পুরা রোস্ট হইছি!',
    successVoice: { rate: '-10%', pitch: '+6Hz' },
    failReactionBn: 'হা হা! ফাও চা মাইরা দিলাম গাইজ!',
    failVoice: { rate: '-10%', pitch: '+5Hz' },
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

function byId(id: string): EncounterDef {
  return ENCOUNTERS_POOL.find((e) => e.id === id) || ENCOUNTERS_POOL[0];
}

/**
 * Endless Survival Encounter Picker:
 * - First 5 encounters introduce the core cast + disguised underage trick cleanly.
 * - During Monsoon Rain (`isRaining === true`), strongly favors rain-soaked double-bonus customers (and first rain encounter is guaranteed rain customer).
 * - Afterwards endlessly mixes normal customers, disguised kids, school kids, gully gangs, verified adults, and Chadabaz bosses!
 */
export function pickEndlessEncounter(
  encounterNumber: number,
  isRaining: boolean,
  rainJustStarted: boolean,
  lastEncounterId: string | null
): EncounterDef {
  if (rainJustStarted) {
    return Math.random() > 0.4 ? byId('rain_customer_1') : byId('rain_customer_2');
  }

  if (encounterNumber === 0) return byId('good_tired_adult_cha');
  if (encounterNumber === 1) return byId('disguised_kid_cig');
  if (encounterNumber === 2) return byId('good_food_blogger');
  if (encounterNumber === 3) return byId('arrogant_youtuber');
  if (encounterNumber === 4) return byId('adult_cig_office');
  if (encounterNumber === 5) return byId('chadabaz_boss_1');

  if (isRaining && Math.random() < 0.65) {
    const rainPool = ENCOUNTERS_POOL.filter((e) => e.category === 'rain_customer');
    const filtered = rainPool.filter((e) => e.id !== lastEncounterId);
    const pool = filtered.length > 0 ? filtered : rainPool;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  const nonRainPool = ENCOUNTERS_POOL.filter((e) => e.category !== 'rain_customer');
  const candidates = nonRainPool.filter((e) => e.id !== lastEncounterId);
  const pool = candidates.length > 0 ? candidates : nonRainPool;
  return pool[Math.floor(Math.random() * pool.length)];
}
