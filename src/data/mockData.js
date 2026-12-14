export const BUY_PACKAGES = [
  {
    id: 'pkg-1',
    amount: 200,
    method: 'NAGAD',
    bonusRate: 3.1,
    bonusAmount: 13.45,
    agentNumber: '01812-345678',
    tag: 'জনপ্রিয়',
  },
  {
    id: 'pkg-2',
    amount: 2580,
    method: 'BKASH',
    bonusRate: 3.1,
    bonusAmount: 14.38,
    agentNumber: '01712-987654',
    tag: 'দ্রুত ডেলিভারি',
  },
  {
    id: 'pkg-3',
    amount: 2580,
    method: 'BKASH',
    bonusRate: 3.1,
    bonusAmount: 14.38,
    agentNumber: '01715-223344',
    tag: 'ভেরিফায়েড',
  },
  {
    id: 'pkg-4',
    amount: 500,
    method: 'BKASH',
    bonusRate: 3.25,
    bonusAmount: 16.25,
    agentNumber: '01719-445566',
    tag: 'উচ্চ বোনাস',
  },
  {
    id: 'pkg-5',
    amount: 1000,
    method: 'NAGAD',
    bonusRate: 3.4,
    bonusAmount: 34.0,
    agentNumber: '01819-778899',
    tag: 'সেরা অফার',
  },
  {
    id: 'pkg-6',
    amount: 5000,
    method: 'BKASH',
    bonusRate: 3.6,
    bonusAmount: 180.0,
    agentNumber: '01711-009988',
    tag: 'ভিআইপি',
  },
];

export const WITHDRAW_AMOUNTS = [200, 500, 1000, 2000, 3000, 4000, 5000, 7500, 10000];

export const INITIAL_USER = {
  id: '10159',
  name: 'ইউজার 10159',
  initial: 'U',
  phone: '01720000147',
  balance: 0,
  todayIncome: 0,
  totalBonus: 0,
  bkashNumber: '01720000147',
  nagadNumber: '01820000147',
  autoWithdraw: false,
  autoWithdrawEndsAt: null,
  twoFactorEnabled: true,
  dailyCheckinStreak: 0,
  lastCheckinDate: null,
};

export const INITIAL_TEAM = [
  {
    id: '10204',
    name: 'রাফি আহমেদ',
    phone: '0175****321',
    level: 1,
    joinedAt: '10 ডিসেম্বর 2026',
    status: 'সক্রিয়',
    tasksCompleted: 24,
    commissionEarned: 120.5,
  },
  {
    id: '10248',
    name: 'সাব্বির হোসেন',
    phone: '0183****890',
    level: 1,
    joinedAt: '11 ডিসেম্বর 2026',
    status: 'সক্রিয়',
    tasksCompleted: 102,
    commissionEarned: 185.0,
  },
  {
    id: '10312',
    name: 'নুসরাত জাহান',
    phone: '0191****412',
    level: 2,
    joinedAt: '13 ডিসেম্বর 2026',
    status: 'অপেক্ষমান',
    tasksCompleted: 1,
    commissionEarned: 24.0,
  },
];

export const PROMO_CODES = {
  PAYLINK50: 50,
  BONUS100: 100,
  WELCOME25: 25,
};

export const TUTORIAL_STEPS = [
  {
    step: 1,
    title: 'প্ল্যাটফর্ম ব্যালেন্স কিনুন',
    desc: 'নিচের "কিনুন" ট্যাবে গিয়ে আপনার পছন্দের bKash বা Nagad প্যাকেজ নির্বাচন করুন এবং এজেন্ট নাম্বারে সেন্ড মানি করে TrxID জমা দিন।',
  },
  {
    step: 2,
    title: 'প্রতি লোডে নিশ্চিত বোনাস পান',
    desc: 'প্রতিটি সফল ক্রয় অর্ডারে 3.10% থেকে 3.60% পর্যন্ত তাৎক্ষণিক বোনাস আপনার মূল ব্যালেন্স এবং আজকের আয়ে যুক্ত হবে।',
  },
  {
    step: 3,
    title: 'গিফট ও রেফারেল বোনাস সংগ্রহ করুন',
    desc: 'মাঝখানের সবুজ "গিফট" বাটনে ক্লিক করে দৈনিক চেক-ইন বোনাস ও প্রোমো কোড রিডিম করুন এবং বন্ধুদের রেফার করে টিম কমিশন আয় করুন।',
  },
  {
    step: 4,
    title: '24 ঘন্টা পর পর নিরাপদ উত্তোলন',
    desc: '"উত্তোলন" ট্যাবে আপনার bKash বা Nagad নাম্বার সেট করুন, পরিমাণ নির্বাচন করুন এবং অটো উইথড্র চালু রেখে অথবা সরাসরি "জমা দিন" চাপুন।',
  },
];

export const FAQS = [
  {
    q: 'অর্ডার করার কতক্ষণের মধ্যে ব্যালেন্স ও বোনাস যোগ হয়?',
    a: 'সঠিক TrxID জমা দেওয়ার 1 থেকে 5 মিনিটের মধ্যেই অর্ডারটি যাচাই হয়ে আপনার অ্যাকাউন্টে মূল টাকা ও বোনাস যোগ হয়ে যায়।',
  },
  {
    q: 'উত্তোলন (Withdraw) রিকোয়েস্ট প্রসেস হতে কত সময় লাগে?',
    a: 'সাধারণত 15-30 মিনিটের মধ্যে আপনার নির্বাচিত bKash বা Nagad নাম্বারে টাকা পৌঁছে যায়। প্রতি 24 ঘন্টা পর পর নতুন উত্তোলন রিকোয়েস্ট করা যায়।',
  },
  {
    q: 'অটো উইথড্র ফিচারটি কীভাবে কাজ করে?',
    a: 'অটো উইথড্র অপশনে টিক দিয়ে রাখলে 24 ঘন্টার কাউন্টডাউন শেষ হওয়ার সাথে সাথেই স্বয়ংক্রিয়ভাবে উত্তোলন রিকোয়েস্ট সাবমিট হয়ে যাবে।',
  },
  {
    q: 'রেফারেল কমিশন কত শতাংশ পাওয়া যায়?',
    a: 'লেভেল-1 রেফারেলে 3%, লেভেল-2 তে 1.5% এবং লেভেল-3 তে 0.5% আজীবন টিম কমিশন পাওয়া যায়।',
  },
];
