import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Gift,
  Headphones,
  KeyRound,
  MessageSquare,
  PlayCircle,
  ReceiptText,
  Send,
  ShieldCheck,
  ShoppingCart,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FAQS, TUTORIAL_STEPS } from '../data/mockData';
import { formatCurrency, formatNumber } from '../utils/formatters';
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
  const { user, team, lang, showToast } = useApp();
  const refLink = `https://paylink.app/register?ref=${user.id}`;

  const copyRef = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(refLink).catch(() => {});
    showToast(lang === 'bn' ? 'রেফারেল লিংক কপি হয়েছে!' : 'Referral link copied!');
  };

  return (
    <div className="pb-24">
      <SubPageHeader title={lang === 'bn' ? 'আমার দল (রেফারেল)' : 'My Team (Referrals)'} />
      <div className="px-4 pt-4 space-y-4">
        <div className="paylink-hero-gradient rounded-2xl p-4 text-white shadow-md">
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-xs text-white/85">
                {lang === 'bn' ? 'মোট টিম সদস্য' : 'Total Team Members'}
              </p>
              <p className="text-3xl font-bold mt-0.5">
                {formatNumber(team.length, lang)}
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
          </div>

          <div className="mt-3.5 bg-white/15 border border-white/25 rounded-xl p-2.5 flex items-center justify-between gap-2 relative z-10">
            <span className="text-xs truncate text-white/95">{refLink}</span>
            <button
              type="button"
              onClick={copyRef}
              className="shrink-0 bg-white text-[#0D8E5A] px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              <span>{lang === 'bn' ? 'কপি' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Referral Milestone Rewards (৳110 total per referral) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              {lang === 'bn' ? 'প্রতি রেফারে ৳ 110 বোনাস' : '৳ 110 Bonus Per Referral'}
            </h3>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0D8E5A] border border-emerald-200">
              {lang === 'bn' ? 'মোট ৳ 110' : 'Total ৳ 110'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { step: 'ধাপ 1', req: '1টি টাস্ক', reward: '৳ 10' },
              { step: 'ধাপ 2', req: 'আরও 20টি টাস্ক', reward: '৳ 50' },
              { step: 'ধাপ 3', req: '100টি টাস্ক', reward: '৳ 50' },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-[#F6F8F7] border border-slate-200/70 p-2.5 text-center"
              >
                <div className="text-[10px] font-semibold text-[#0D8E5A]">{item.step}</div>
                <div className="text-base font-bold text-slate-900 mt-0.5">{item.reward}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{item.req}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Lifetime Commission tiers */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-2">
            {lang === 'bn' ? 'লাইফটাইম টিম কমিশন' : 'Lifetime Team Commission'}
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {[
              { lvl: 'লেভেল 1', rate: '3.0%' },
              { lvl: 'লেভেল 2', rate: '1.5%' },
              { lvl: 'লেভেল 3', rate: '0.5%' },
            ].map((tier) => (
              <div
                key={tier.lvl}
                className="bg-white rounded-xl border border-slate-200/80 p-3 text-center shadow-xs"
              >
                <div className="text-xs text-slate-500">{tier.lvl}</div>
                <div className="text-base font-bold text-[#0D8E5A] mt-0.5">{tier.rate}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Team Member List */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-2">
            {lang === 'bn' ? 'রেফারেল তালিকা' : 'Referral List'}
          </h3>
          <div className="space-y-2.5">
            {team.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center justify-between shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-[#0D8E5A] font-bold flex items-center justify-center text-sm">
                    {member.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {member.name} <span className="text-xs text-slate-400">#{member.id}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {member.phone} • {formatNumber(member.tasksCompleted || 0, lang)}{' '}
                      {lang === 'bn' ? 'টি টাস্ক' : 'tasks'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-[#0D8E5A]">
                    +{formatCurrency(member.commissionEarned, lang)}
                  </div>
                  <span className="inline-block mt-0.5 text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-[#0D8E5A] font-medium">
                    {member.status}
                  </span>
                </div>
              </div>
            ))}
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
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {tx.status === 'completed' ? (
                        <>
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>{lang === 'bn' ? 'সম্পন্ন' : 'Completed'}</span>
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
  const { lang, showToast } = useApp();
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [pin, setPin] = useState('');

  const handleSavePassword = (e) => {
    e.preventDefault();
    if (newPass.length < 6) {
      showToast(
        lang === 'bn' ? 'নতুন পাসওয়ার্ড কমপক্ষে 6 অক্ষরের হতে হবে' : 'Password must be 6+ chars',
        'error'
      );
      return;
    }
    setOldPass('');
    setNewPass('');
    showToast(lang === 'bn' ? 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে' : 'Password updated!');
  };

  const handleSavePin = (e) => {
    e.preventDefault();
    if (pin.length !== 4) {
      showToast(lang === 'bn' ? '4 সংখ্যার পিন দিন' : 'Enter 4-digit PIN', 'error');
      return;
    }
    setPin('');
    showToast(lang === 'bn' ? 'উত্তোলন পিন সেট করা হয়েছে' : 'Withdrawal PIN saved!');
  };

  return (
    <div className="pb-24">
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

        {/* Transaction PIN */}
        <form
          onSubmit={handleSavePin}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3 shadow-xs"
        >
          <div className="text-sm font-bold text-slate-900">
            {lang === 'bn' ? 'উত্তোলন সিকিউরিটি পিন (4 সংখ্যা)' : 'Withdrawal PIN (4 Digits)'}
          </div>
          <div className="flex gap-2">
            <input
              type="password"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tracking-widest focus:outline-none focus:border-[#0D8E5A]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer"
            >
              {lang === 'bn' ? 'সেট পিন' : 'Set PIN'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SupportPage() {
  const { lang, submitSupportTicket, supportTickets } = useApp();
  const [openFaq, setOpenFaq] = useState(0);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    submitSupportTicket({ subject, message });
    setSubject('');
    setMessage('');
  };

  return (
    <div className="pb-24">
      <SubPageHeader title={lang === 'bn' ? 'সাপোর্ট সেন্টার' : 'Support Center'} />
      <div className="px-4 pt-4 space-y-4">
        <div className="paylink-hero-gradient rounded-2xl p-4 text-white shadow-md flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 relative z-10">
            <Headphones className="w-6 h-6 text-white" />
          </div>
          <div className="relative z-10">
            <h2 className="text-base font-bold">
              {lang === 'bn' ? '24/7 লাইভ সাপোর্ট' : '24/7 Live Support'}
            </h2>
            <p className="text-xs text-white/85">
              {lang === 'bn'
                ? 'যেকোনো অর্ডার বা পেমেন্ট সমস্যায় আমাদের সাথে যোগাযোগ করুন'
                : 'Contact us anytime for order or payment help'}
            </p>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-2">
            {lang === 'bn' ? 'সাধারণ জিজ্ঞাসা (FAQ)' : 'Frequently Asked Questions'}
          </h3>
          <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="p-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full flex items-center justify-between text-left gap-2 cursor-pointer"
                >
                  <span className="text-xs font-bold text-slate-800">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Ticket Form */}
        <form
          onSubmit={handleSend}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3 shadow-xs"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <MessageSquare className="w-4 h-4 text-[#0D8E5A]" />
            <span>{lang === 'bn' ? 'সাপোর্ট মেসেজ পাঠান' : 'Send Support Message'}</span>
          </div>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={lang === 'bn' ? 'সমস্যার বিষয় (যেমন: পেমেন্ট পেন্ডিং)' : 'Subject'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D8E5A]"
          />
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={lang === 'bn' ? 'বিস্তারিত লিখুন...' : 'Describe your issue...'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D8E5A]"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#0D8E5A] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{lang === 'bn' ? 'বার্তা পাঠান' : 'Send Message'}</span>
          </button>
        </form>

        {supportTickets.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-700">
              {lang === 'bn' ? 'আপনার পাঠানো টিকিট' : 'Your Tickets'}
            </h4>
            {supportTickets.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-slate-800">{t.subject}</div>
                  <div className="text-slate-500">{t.id}</div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-medium">
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        )}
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
