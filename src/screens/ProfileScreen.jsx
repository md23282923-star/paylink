import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  Globe,
  Headphones,
  Lock,
  LogOut,
  ReceiptText,
  User,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, maskPhone } from '../utils/formatters';
import { TopHeader } from '../components/TopHeader';

export function ProfileScreen() {
  const {
    user,
    lang,
    hideBalance,
    toggleHideBalance,
    setLanguage,
    setSubPage,
    openHistory,
    logout,
  } = useApp();
  const [langModalOpen, setLangModalOpen] = useState(false);

  return (
    <div className="pb-28">
      <TopHeader />

      <div className="px-4 pt-3.5 space-y-4">
        {/* Emerald Profile Balance Card */}
        <div className="paylink-hero-gradient rounded-[22px] p-5 text-white">
          <div className="flex items-center gap-3.5 relative z-10">
            <div className="w-13 h-13 rounded-full bg-white/20 border border-white/35 flex items-center justify-center text-2xl font-bold text-white shadow-xs backdrop-blur-xs">
              {user.initial || 'U'}
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight">ID {user.id}</div>
              <div className="flex items-center gap-1.5 text-xs text-white/90 mt-0.5">
                <Lock className="w-3.5 h-3.5" />
                <span>{maskPhone(user.phone)}</span>
              </div>
            </div>
          </div>

          <div className="my-3.5 h-px bg-white/20 relative z-10" />

          <div className="flex items-end justify-between relative z-10">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-white/85">
                <span>{lang === 'bn' ? 'মোট ব্যালেন্স:' : 'Total Balance:'}</span>
                <button
                  type="button"
                  onClick={toggleHideBalance}
                  aria-label={hideBalance ? 'Show balance' : 'Hide balance'}
                  className="p-0.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
                >
                  {hideBalance ? (
                    <EyeOff className="w-3.5 h-3.5 text-white/90" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-white/90" />
                  )}
                </button>
              </div>
              <div className="text-[30px] font-extrabold tracking-tight leading-tight mt-0.5 tabular-nums drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)]">
                {hideBalance ? '৳ ••••' : formatCurrency(user.balance, lang)}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSubPage('balance-details')}
              className="flex items-center gap-1 bg-white/20 hover:bg-white/30 border border-white/30 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors cursor-pointer"
            >
              <span>{lang === 'bn' ? 'বিস্তারিত' : 'Details'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Account Features Section */}
        <div>
          <h2 className="text-[15px] font-bold text-slate-900 mb-2.5">
            {lang === 'bn' ? 'অ্যাকাউন্ট সুবিধা' : 'Account Features'}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSubPage('team')}
              className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center gap-3 text-left shadow-xs hover:border-emerald-200 active:scale-[0.99] transition cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-[#0D8E5A] shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">
                  {lang === 'bn' ? 'আমার দল' : 'My Team'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {lang === 'bn' ? 'রেফারেল তালিকা' : 'Referral list'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => openHistory('all')}
              className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center gap-3 text-left shadow-xs hover:border-emerald-200 active:scale-[0.99] transition cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-[#0D8E5A] shrink-0">
                <ReceiptText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">
                  {lang === 'bn' ? 'অর্ডার হিস্ট্রি' : 'Order History'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {lang === 'bn' ? 'পুরো লেনদেন' : 'All transactions'}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Settings & Support List */}
        <div>
          <h2 className="text-[15px] font-bold text-slate-900 mb-2.5">
            {lang === 'bn' ? 'সেটিংস ও সহায়তা' : 'Settings & Support'}
          </h2>
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
            <button
              type="button"
              onClick={() => setSubPage('security')}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-slate-600 stroke-[1.8]" />
                <span className="text-sm font-medium text-slate-800">
                  {lang === 'bn' ? 'নিরাপত্তা ও পাসওয়ার্ড' : 'Security & Password'}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => setLangModalOpen(true)}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-slate-600 stroke-[1.8]" />
                <span className="text-sm font-medium text-slate-800">
                  {lang === 'bn'
                    ? 'ভাষা নির্বাচন (বাংলা)'
                    : 'Language Selection (English)'}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => setSubPage('support')}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Headphones className="w-5 h-5 text-slate-600 stroke-[1.8]" />
                <span className="text-sm font-medium text-slate-800">
                  {lang === 'bn' ? 'সাপোর্ট সেন্টার' : 'Support Center'}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={logout}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-red-50/60 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <LogOut className="w-5 h-5 text-red-500 stroke-[1.8]" />
                <span className="text-sm font-semibold text-red-600">
                  {lang === 'bn' ? 'লগ আউট' : 'Log Out'}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-red-300" />
            </button>
          </div>
        </div>

        {/* Official Telegram Channel Card */}
        <a
          href="https://t.me/PayLinkOfficial"
          target="_blank"
          rel="noopener noreferrer"
          className="block bg-gradient-to-r from-[#F0F9FF] via-white to-[#ECFDF5] rounded-2xl border border-sky-200/80 p-3.5 shadow-xs hover:border-sky-300 transition-colors"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#229ED9] text-white flex items-center justify-center shrink-0 shadow-sm shadow-sky-500/20">
                <svg viewBox="0 0 24 24" className="w-5 h-5 -ml-0.5" fill="currentColor">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">
                  {lang === 'bn'
                    ? 'অফিশিয়াল টেলিগ্রাম চ্যানেল'
                    : 'Official Telegram Channel'}
                </div>
                <div className="text-[11px] text-slate-500 truncate mt-0.5">
                  {lang === 'bn'
                    ? 'নতুন আপডেট, অফার ও পেমেন্ট প্রুফ পেতে যুক্ত হোন'
                    : 'Join for updates, offers & payment proofs'}
                </div>
              </div>
            </div>

            <span className="shrink-0 px-3 py-1.5 rounded-full bg-[#229ED9] text-white text-xs font-semibold shadow-2xs">
              {lang === 'bn' ? 'যুক্ত হোন' : 'Join'}
            </span>
          </div>
        </a>
      </div>

      {/* Language Selector Modal */}
      {langModalOpen &&
        createPortal(
          <div className="paylink-backdrop-enter fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="paylink-sheet-enter bg-white w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-base">
                  {lang === 'bn' ? 'ভাষা নির্বাচন করুন' : 'Select Language'}
                </h3>
                <button
                  type="button"
                  onClick={() => setLangModalOpen(false)}
                  className="p-1.5 rounded-full bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {[
                  { code: 'bn', label: 'বাংলা (Bengali)', sub: 'ডিফল্ট ভাষা' },
                  { code: 'en', label: 'English', sub: 'International' },
                ].map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      setLanguage(opt.code);
                      setLangModalOpen(false);
                    }}
                    className={`w-full p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition ${
                      lang === opt.code
                        ? 'border-[#0D8E5A] bg-emerald-50/70'
                        : 'border-slate-200 hover:border-emerald-200'
                    }`}
                  >
                    <div className="text-left">
                      <div className="text-sm font-bold text-slate-900">{opt.label}</div>
                      <div className="text-xs text-slate-500">{opt.sub}</div>
                    </div>
                    {lang === opt.code && (
                      <div className="w-6 h-6 rounded-full bg-[#0D8E5A] text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
