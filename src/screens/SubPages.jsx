import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Gift,
  Headphones,
  KeyRound,
  PlayCircle,
  ReceiptText,
  ShoppingCart,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TUTORIAL_STEPS } from '../data/mockData';
import { formatBanglaDate, formatCurrency, formatInteger, formatNumber } from '../utils/formatters';
import { BkashIcon, NagadIcon, PayLinkBadge } from '../components/BrandIcons';

function SubPageHeader({ title }) {
  const { setSubPage } = useApp();
  return (
    <header className="sticky top-0 z-30 h-[60px] bg-white border-b border-slate-100 px-4 flex items-center justify-between">
      <button
        type="button"
        onClick={() => setSubPage(null)}
        className="p-1.5 -ml-1.5 rounded-full text-[#0D8E5A] hover:bg-emerald-50 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
      </button>
      <h1 className="text-[16px] font-bold text-slate-900">{title}</h1>
      <div className="w-8" />
    </header>
  );
}

export function BalanceDetailsPage() {
  const { user, transactions, lang, navigateTab } = useApp();

  const totalBought = transactions
    .filter((t) => t.type === 'buy')
    .reduce((s, t) => s + t.amount, 0);
  const totalWithdrawn = transactions
    .filter((t) => t.type === 'withdraw')
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="pb-24">
      <SubPageHeader title={lang === 'bn' ? 'ব্যালেন্স বিস্তারিত' : 'Balance Details'} />
      <div className="px-4 pt-4 space-y-4">
        <div className="paylink-hero-gradient rounded-2xl p-5 text-white shadow-md">
          <p className="text-xs text-white/85 relative z-10">
            {lang === 'bn' ? 'বর্তমান ব্যবহারযোগ্য ব্যালেন্স' : 'Available Balance'}
          </p>
          <p className="text-[34px] font-bold mt-1 relative z-10">
            {formatCurrency(user.balance, lang)}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2.5 relative z-10">
            <button
              type="button"
              onClick={() => navigateTab('buy')}
              className="bg-white text-[#0D8E5A] font-bold text-xs py-2.5 rounded-xl shadow-xs cursor-pointer"
            >
              {lang === 'bn' ? '+ ব্যালেন্স কিনুন' : '+ Buy Balance'}
            </button>
            <button
              type="button"
              onClick={() => navigateTab('withdraw')}
              className="bg-white/20 border border-white/30 text-white font-bold text-xs py-2.5 rounded-xl cursor-pointer"
            >
              {lang === 'bn' ? 'উত্তোলন করুন' : 'Withdraw'}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs">
          {[
            {
              label: lang === 'bn' ? 'আজকের আয়' : "Today's Income",
              val: formatCurrency(user.todayIncome, lang),
            },
            {
              label: lang === 'bn' ? 'মোট অর্জিত বোনাস' : 'Total Bonus Earned',
              val: formatCurrency(user.totalBonus, lang),
            },
            {
              label: lang === 'bn' ? 'মোট ক্রয় পরিমাণ' : 'Total Purchased',
              val: formatCurrency(totalBought, lang),
            },
            {
              label: lang === 'bn' ? 'মোট উত্তোলন রিকোয়েস্ট' : 'Total Withdrawn',
              val: formatCurrency(totalWithdrawn, lang),
            },
          ].map((row) => (
            <div key={row.label} className="px-4 py-3.5 flex items-center justify-between">
              <span className="text-sm text-slate-600">{row.label}</span>
              <span className="text-sm font-bold text-slate-900">{row.val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeamPage() {
  const { user, team, referralSummary, lang, showToast } = useApp();
  const [activeLevel, setActiveLevel] = useState(1);
  const refLink = `https://paylink-roan-gamma.vercel.app/?ref=${user.id}`;

  const level1Members = team.filter((m) => m.level === 1);
  const level2Members = team.filter((m) => m.level === 2);
  const visibleMembers = activeLevel === 1 ? level1Members : level2Members;

  const totalCommission = referralSummary?.totalCommission || 0;
  const totalBonus = referralSummary?.totalBonus || 0;
  const todayCommission = referralSummary?.todayCommission || 0;
  const todayBonus = referralSummary?.todayBonus || 0;
  const levelCommission = visibleMembers.reduce((sum, m) => sum + Number(m.commissionEarned || 0), 0);
  const levelBonus = visibleMembers.reduce((sum, m) => sum + Number(m.bonusEarned || 0), 0);

  const copyRef = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(refLink).catch(() => {});
    showToast(lang === 'bn' ? 'রেফারেল লিংক কপি হয়েছে!' : 'Referral link copied!');
  };

  return (
    <div className="pb-28">
      <SubPageHeader title={lang === 'bn' ? 'আমার দল' : 'My Team'} />
      <div className="px-4 pt-4 space-y-3.5">
        {/* Card 1: Total Income Summary (Emerald Hero Card) */}
        <div className="paylink-hero-gradient rounded-[22px] p-5 text-white">
          <div className="flex items-center justify-between relative z-10">
            <h2 className="text-[15px] font-bold">
              {lang === 'bn' ? 'মোট আয়ের সারসংক্ষেপ' : 'Total Income Summary'}
            </h2>
            <span className="px-3 py-1 rounded-full bg-white/18 border border-white/25 text-[11px] font-semibold backdrop-blur-xs">
              {lang === 'bn' ? 'লেভেল 1 ও 2' : 'Level 1 & 2'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4 relative z-10">
            <div>
              <div className="text-[11px] text-white/80">
                {lang === 'bn' ? 'রেফার কমিশন' : 'Refer Commission'}
              </div>
              <div className="text-lg font-extrabold mt-0.5 tabular-nums">
                {formatInteger(totalCommission)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-white/80">
                {lang === 'bn' ? 'রেফার বোনাস' : 'Refer Bonus'}
              </div>
              <div className="text-lg font-extrabold mt-0.5 tabular-nums">
                {formatInteger(totalBonus)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-white/80">
                {lang === 'bn' ? 'মোট সদস্য' : 'Total Members'}
              </div>
              <div className="text-lg font-extrabold mt-0.5 tabular-nums">
                {team.length} {lang === 'bn' ? 'জন' : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Today's Income */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Calendar className="w-4 h-4 text-[#059669]" />
              <span>{lang === 'bn' ? 'আজকের আয়' : "Today's Income"}</span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#059669] text-white text-[11px] font-semibold">
              {formatBanglaDate(new Date(), lang)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3.5">
            <div>
              <div className="text-[11px] text-slate-500">
                {lang === 'bn' ? 'আজকের কমিশন' : "Today's Commission"}
              </div>
              <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatInteger(todayCommission)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">
                {lang === 'bn' ? 'আজকের বোনাস' : "Today's Bonus"}
              </div>
              <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatInteger(todayBonus)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">
                {lang === 'bn' ? 'সক্রিয় সদস্য' : 'Active Members'}
              </div>
              <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {team.filter((m) => m.status === 'সক্রিয়').length} {lang === 'bn' ? 'জন' : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Member Activity Table */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              {lang === 'bn' ? 'সদস্য কার্যক্রম' : 'Member Activity'}
            </h3>

            <div className="inline-flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/70">
              <button
                type="button"
                onClick={() => setActiveLevel(1)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                  activeLevel === 1
                    ? 'bg-[#059669] text-white shadow-2xs'
                    : 'text-slate-600'
                }`}
              >
                {lang === 'bn' ? `লেভেল 1 (${level1Members.length})` : `Level 1 (${level1Members.length})`}
              </button>
              <button
                type="button"
                onClick={() => setActiveLevel(2)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                  activeLevel === 2
                    ? 'bg-[#059669] text-white shadow-2xs'
                    : 'text-slate-600'
                }`}
              >
                {lang === 'bn' ? `লেভেল 2 (${level2Members.length})` : `Level 2 (${level2Members.length})`}
              </button>
            </div>
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-4 text-[11px] font-semibold text-slate-500 border-b border-slate-100 pb-2">
            <span>{lang === 'bn' ? 'সদস্য' : 'Member'}</span>
            <span className="text-center">{lang === 'bn' ? 'কমিশন' : 'Comm.'}</span>
            <span className="text-center">{lang === 'bn' ? 'রেফার বোনাস' : 'Bonus'}</span>
            <span className="text-right">{lang === 'bn' ? 'মোট' : 'Total'}</span>
          </div>

          {/* Table Body / Empty State */}
          {visibleMembers.length === 0 ? (
            <div className="py-5 text-center text-xs text-slate-500 leading-relaxed">
              {lang === 'bn' ? (
                <>
                  এই লেভেলে এখনও কেউ যুক্ত হননি।
                  <br />
                  আপনার রেফারেল লিংক শেয়ার করে দল গড়া শুরু করুন।
                </>
              ) : (
                <>
                  No members in this level yet.
                  <br />
                  Share your referral link to start building your team.
                </>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visibleMembers.map((member) => {
                const comm = Number(member.commissionEarned || 0);
                const bon = Number(member.bonusEarned || 0);
                return (
                  <div
                    key={member.id}
                    className="grid grid-cols-4 items-center py-2.5 text-xs"
                  >
                    <span className="font-semibold text-slate-800 truncate">
                      {member.name}
                    </span>
                    <span className="text-center text-slate-600 tabular-nums">
                      {formatInteger(comm)}
                    </span>
                    <span className="text-center text-slate-600 tabular-nums">
                      {formatInteger(bon)}
                    </span>
                    <span className="text-right font-bold text-[#059669] tabular-nums">
                      {formatInteger(comm + bon)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Table Footer Summary */}
          <div className="grid grid-cols-4 items-center bg-[#F6F8F7] rounded-xl px-3 py-2.5 text-xs font-bold">
            <span className="text-slate-800">
              {lang === 'bn'
                ? `সর্বমোট (${visibleMembers.length} জন)`
                : `Total (${visibleMembers.length})`}
            </span>
            <span className="text-center text-[#059669] tabular-nums">
              +{formatInteger(levelCommission)}
            </span>
            <span className="text-center text-[#059669] tabular-nums">
              {formatInteger(levelBonus)}
            </span>
            <span className="text-right text-slate-900 tabular-nums">
              {formatInteger(levelCommission + levelBonus)}
            </span>
          </div>
        </div>

        {/* Card 4: Your Referral Link */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900">
            {lang === 'bn' ? 'আপনার রেফারেল লিংক' : 'Your Referral Link'}
          </h3>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-1.5 pl-3 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700 truncate">
              {refLink}
            </span>
            <button
              type="button"
              onClick={copyRef}
              className="shrink-0 bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'কপি করুন' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HistoryPage() {
  const { transactions, historyFilter, setHistoryFilter, lang } = useApp();

  const filtered = transactions.filter((t) =>
    historyFilter === 'all' ? true : t.type === historyFilter
  );

  const tabs = [
    { key: 'all', label: lang === 'bn' ? 'সকল' : 'All' },
    { key: 'buy', label: lang === 'bn' ? 'ক্রয়' : 'Buy' },
    { key: 'withdraw', label: lang === 'bn' ? 'উত্তোলন' : 'Withdraw' },
    { key: 'gift', label: lang === 'bn' ? 'গিফট' : 'Gift' },
  ];

  return (
    <div className="pb-24">
      <SubPageHeader title={lang === 'bn' ? 'অর্ডার হিস্ট্রি' : 'Order History'} />
      <div className="px-4 pt-3.5 space-y-3.5">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setHistoryFilter(tab.key)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                historyFilter === tab.key
                  ? 'bg-[#0D8E5A] text-white'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <ReceiptText className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-800">
              {lang === 'bn' ? 'কোনো লেনদেন পাওয়া যায়নি' : 'No transactions found'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {lang === 'bn'
                ? 'ক্রয় অর্ডার, উত্তোলন বা গিফট ক্লেইম করলে এখানে দেখা যাবে।'
                : 'Your buy, withdraw, and gift records will appear here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((tx) => {
              const Icon =
                tx.type === 'buy'
                  ? ShoppingCart
                  : tx.type === 'withdraw'
                    ? Wallet
                    : Gift;
              const title =
                tx.type === 'buy'
                  ? lang === 'bn'
                    ? `ব্যালেন্স ক্রয় (${tx.method})`
                    : `Buy Balance (${tx.method})`
                  : tx.type === 'withdraw'
                    ? lang === 'bn'
                      ? `উত্তোলন (${tx.method})`
                      : `Withdraw (${tx.method})`
                    : lang === 'bn'
                      ? `গিফট বোনাস (${tx.method})`
                      : `Gift Bonus (${tx.method})`;

              return (
                <div
                  key={tx.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center justify-between shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    {tx.method === 'BKASH' ? (
                      <BkashIcon className="w-10 h-10 rounded-xl" />
                    ) : tx.method === 'NAGAD' || tx.method === 'NOGOD' ? (
                      <NagadIcon className="w-10 h-10 rounded-xl" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0D8E5A] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-bold text-slate-900">{title}</div>
                      <div className="text-[11px] text-slate-500">
                        {tx.id} • {new Date(tx.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`text-sm font-bold ${
                        tx.type === 'withdraw' ? 'text-rose-600' : 'text-[#0D8E5A]'
                      }`}
                    >
                      {tx.type === 'withdraw' ? '-' : '+'}
                      {formatCurrency(tx.amount, lang)}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium mt-0.5 ${
                        tx.status === 'completed'
                          ? 'bg-emerald-50 text-[#0D8E5A]'
                          : tx.status === 'scheduled'
                            ? 'bg-sky-50 text-sky-700'
                            : tx.status === 'rejected'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {tx.status === 'completed' ? (
                        <>
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>{lang === 'bn' ? 'সম্পন্ন' : 'Completed'}</span>
                        </>
                      ) : tx.status === 'scheduled' ? (
                        <>
                          <Clock className="w-2.5 h-2.5" />
                          <span>{lang === 'bn' ? 'শিডিউলড' : 'Scheduled'}</span>
                        </>
                      ) : tx.status === 'rejected' ? (
                        <>
                          <Clock className="w-2.5 h-2.5" />
                          <span>{lang === 'bn' ? 'বাতিল' : 'Rejected'}</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-2.5 h-2.5" />
                          <span>{lang === 'bn' ? 'অপেক্ষমান' : 'Pending'}</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function SecurityPage() {
  const { lang, showToast, changePassword } = useApp();
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (newPass.length < 6) {
      showToast(
        lang === 'bn' ? 'নতুন পাসওয়ার্ড কমপক্ষে 6 অক্ষরের হতে হবে' : 'Password must be 6+ chars',
        'error'
      );
      return;
    }
    const ok = await changePassword(newPass);
    if (ok) {
      setOldPass('');
      setNewPass('');
    }
  };

  return (
    <div className="pb-28">
      <SubPageHeader title={lang === 'bn' ? 'নিরাপত্তা ও পাসওয়ার্ড' : 'Security & Password'} />
      <div className="px-4 pt-4 space-y-4">
        {/* Change Password */}
        <form
          onSubmit={handleSavePassword}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3 shadow-xs"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <KeyRound className="w-4 h-4 text-[#0D8E5A]" />
            <span>{lang === 'bn' ? 'লগইন পাসওয়ার্ড পরিবর্তন' : 'Change Password'}</span>
          </div>
          <input
            type="password"
            value={oldPass}
            onChange={(e) => setOldPass(e.target.value)}
            placeholder={lang === 'bn' ? 'বর্তমান পাসওয়ার্ড' : 'Current password'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D8E5A]"
          />
          <input
            type="password"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder={lang === 'bn' ? 'নতুন পাসওয়ার্ড (কমপক্ষে 6 অক্ষর)' : 'New password'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D8E5A]"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#0D8E5A] text-white text-sm font-semibold cursor-pointer"
          >
            {lang === 'bn' ? 'পাসওয়ার্ড আপডেট করুন' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function SupportPage() {
  const { lang } = useApp();

  return (
    <div className="pb-28">
      <SubPageHeader title={lang === 'bn' ? 'সাপোর্ট সেন্টার' : 'Support Center'} />
      <div className="px-4 pt-4 space-y-4">
        <div className="paylink-hero-gradient rounded-[22px] p-5 text-white flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-white/20 border border-white/25 flex items-center justify-center shrink-0 relative z-10">
            <Headphones className="w-6 h-6 text-white" />
          </div>
          <div className="relative z-10">
            <h2 className="text-base font-bold">
              {lang === 'bn' ? '24/7 টেলিগ্রাম সাপোর্ট' : '24/7 Telegram Support'}
            </h2>
            <p className="text-xs text-white/85 mt-0.5">
              {lang === 'bn'
                ? 'যেকোনো অর্ডার বা পেমেন্ট সমস্যায় সরাসরি টেলিগ্রামে যোগাযোগ করুন'
                : 'Contact us directly on Telegram for any order or payment help'}
            </p>
          </div>
        </div>

        {/* Direct Telegram Support Card */}
        <a
          href="https://t.me/PayLinkSupport"
          target="_blank"
          rel="noopener noreferrer"
          className="block bg-white rounded-2xl border border-sky-200/90 p-5 shadow-xs hover:border-sky-300 transition-colors"
        >
          <div className="flex items-center gap-3.5">
            <img
              src="./telegram-logo.png"
              alt="Telegram Support"
              className="w-13 h-13 rounded-full object-cover shrink-0 shadow-xs"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-bold text-slate-900">
                {lang === 'bn' ? 'অফিশিয়াল টেলিগ্রাম সাপোর্ট' : 'Official Telegram Support'}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {lang === 'bn'
                  ? 'সরাসরি আমাদের সাথে কথা বলুন (@PayLinkSupport)'
                  : 'Chat directly with our support team (@PayLinkSupport)'}
              </div>
            </div>
          </div>

          <div className="mt-4 w-full py-3 rounded-xl bg-[#229ED9] hover:bg-[#1D8CC2] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm shadow-sky-500/20">
            <span>{lang === 'bn' ? 'টেলিগ্রামে মেসেজ দিন' : 'Message on Telegram'}</span>
            <ExternalLink className="w-4 h-4" />
          </div>
        </a>
      </div>
    </div>
  );
}

export function TutorialPage() {
  const { lang, navigateTab, setSubPage } = useApp();

  return (
    <div className="pb-24">
      <SubPageHeader title={lang === 'bn' ? 'কাজের টিউটোরিয়াল' : 'How PayLink Works'} />
      <div className="px-4 pt-4 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5 shadow-xs">
          <PayLinkBadge size="md" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {lang === 'bn' ? 'PayLink ব্যবহারের গাইড' : 'PayLink User Guide'}
            </h2>
            <p className="text-xs text-slate-500">
              {lang === 'bn'
                ? '4টি সহজ ধাপে আয় এবং উত্তোলন শুরু করুন'
                : 'Start earning & withdrawing in 4 easy steps'}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {TUTORIAL_STEPS.map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 text-[#0D8E5A] font-bold text-sm flex items-center justify-center shrink-0">
                {formatNumber(item.step, lang)}
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setSubPage(null);
            navigateTab('buy');
          }}
          className="w-full py-3 rounded-2xl bg-[#0D8E5A] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
        >
          <PlayCircle className="w-4 h-4" />
          <span>{lang === 'bn' ? 'এখনই শুরু করুন (কিনুন)' : 'Get Started (Buy Now)'}</span>
        </button>
      </div>
    </div>
  );
}
