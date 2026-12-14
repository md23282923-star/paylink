import React, { useState } from 'react';
import { CalendarCheck, Check, Gift, Lock, Ticket, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatNumber } from '../utils/formatters';
import { TopHeader } from '../components/TopHeader';

export function GiftScreen() {
  const { user, transactions, lang, claimDailyGift, redeemPromoCode, setSubPage } = useApp();
  const [promoCode, setPromoCode] = useState('');

  const todayStr = new Date().toISOString().slice(0, 10);
  const alreadyClaimedToday = user.lastCheckinDate === todayStr;
  const boughtTaskToday = transactions.some(
    (t) => t.type === 'buy' && t.createdAt.slice(0, 10) === todayStr
  );

  const handleRedeem = (e) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    const ok = redeemPromoCode(promoCode);
    if (ok) setPromoCode('');
  };

  return (
    <div className="pb-28">
      <TopHeader title={lang === 'bn' ? 'গিফট সেন্টার' : 'Gift Center'} />

      <div className="px-4 pt-3.5 space-y-4">
        {/* Hero Gift Card */}
        <div className="paylink-hero-gradient rounded-2xl p-4 text-white shadow-md">
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <Gift className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs text-white/85">
                  {lang === 'bn' ? 'মোট অর্জিত বোনাস' : 'Total Bonus Earned'}
                </p>
                <p className="text-xl font-bold leading-tight">
                  {formatCurrency(user.totalBonus, lang)}
                </p>
              </div>
            </div>
            <div className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-medium">
              {lang === 'bn'
                ? `স্ট্রিক: ${formatNumber(user.dailyCheckinStreak, 'bn')} দিন`
                : `Streak: ${user.dailyCheckinStreak} days`}
            </div>
          </div>
        </div>

        {/* Daily Check-in Mystery Gift Boxes (No amounts shown, requires 1 task bought today) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-[#0D8E5A]">
                <CalendarCheck className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-slate-900">
                  {lang === 'bn' ? 'দৈনিক গিফট বক্স' : 'Daily Gift Box'}
                </h2>
                <p className="text-xs text-slate-500">
                  {lang === 'bn'
                    ? 'আজ অন্তত 1টি টাস্ক কিনলে গিফট বক্স খুলতে পারবেন'
                    : 'Buy at least 1 task today to unlock your gift box'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 mb-3">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => {
              const claimed = day <= user.dailyCheckinStreak;
              const isNext = day === user.dailyCheckinStreak + 1;
              return (
                <div
                  key={day}
                  className={`rounded-xl py-2 px-1 flex flex-col items-center justify-center border ${
                    claimed
                      ? 'bg-emerald-50 border-[#0D8E5A] text-[#0D8E5A]'
                      : isNext && boughtTaskToday
                        ? 'bg-emerald-50/50 border-emerald-300 text-[#0D8E5A]'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  <span className="text-[10px] font-semibold">
                    {lang === 'bn' ? `দিন ${formatNumber(day, 'bn')}` : `D${day}`}
                  </span>
                  <div className="mt-1">
                    {claimed ? (
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    ) : (
                      <Gift className="w-4 h-4 stroke-[1.8]" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {!alreadyClaimedToday && !boughtTaskToday && (
            <div className="mb-3 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center gap-2 text-[11px] font-medium text-amber-800">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>
                {lang === 'bn'
                  ? 'নিয়ম: আজ 1টি টাস্ক কিনলে এই গিফট বক্সটি খুলবে।'
                  : 'Rule: Buy 1 task today to unlock this gift box.'}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={claimDailyGift}
            disabled={alreadyClaimedToday}
            className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center cursor-pointer ${
              alreadyClaimedToday
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-[#0D8E5A] hover:bg-[#0B784B] text-white shadow-sm'
            }`}
          >
            {alreadyClaimedToday
              ? lang === 'bn'
                ? 'আজকের গিফট বক্স খোলা হয়েছে'
                : 'Gift Box Opened Today'
              : lang === 'bn'
                ? 'আজকের গিফট বক্স খুলুন'
                : 'Open Today’s Gift Box'}
          </button>
        </div>

        {/* Promo / Gift Code Redemption */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-[#0D8E5A]">
              <Ticket className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">
                {lang === 'bn' ? 'গিফট কোড রিডিম' : 'Redeem Gift Code'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'bn'
                  ? 'প্রোমো কোড লিখুন এবং তাৎক্ষণিক ক্যাশব্যাক পান'
                  : 'Enter promo code for instant bonus'}
              </p>
            </div>
          </div>

          <form onSubmit={handleRedeem} className="flex gap-2">
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: PAYLINK50' : 'e.g. PAYLINK50'}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm uppercase focus:outline-none focus:border-[#0D8E5A]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#0D8E5A] hover:bg-[#0B784B] text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              {lang === 'bn' ? 'ব্যবহার' : 'Apply'}
            </button>
          </form>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-500">
              {lang === 'bn' ? 'উপলব্ধ কোড:' : 'Available:'}
            </span>
            {['PAYLINK50', 'BONUS100', 'WELCOME25'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setPromoCode(c)}
                className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-[#0D8E5A] border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Referral Milestone & Lifetime Commission Card (৳110/Refer) */}
        <div
          onClick={() => setSubPage('team')}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs cursor-pointer hover:border-emerald-200 transition-colors space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-[#0D8E5A] shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {lang === 'bn'
                    ? 'রেফারেল বোনাস (প্রতি রেফারে ৳ 110)'
                    : 'Referral Bonus (৳ 110 / Refer)'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {lang === 'bn'
                    ? 'বন্ধু টাস্ক সম্পন্ন করলে বোনাস + লাইফটাইম কমিশন'
                    : 'Task milestone rewards + lifetime commission'}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#0D8E5A] shrink-0">
              {lang === 'bn' ? 'বিস্তারিত →' : 'View →'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { task: '1ম টাস্ক', reward: '৳ 10' },
              { task: '+20 টাস্ক', reward: '৳ 50' },
              { task: '100 টাস্ক', reward: '৳ 50' },
            ].map((m) => (
              <div
                key={m.task}
                className="rounded-xl bg-[#F6F8F7] border border-slate-200/70 py-2 px-2 text-center"
              >
                <div className="text-[11px] text-slate-500 font-medium">{m.task}</div>
                <div className="text-sm font-bold text-[#0D8E5A] mt-0.5">{m.reward}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
