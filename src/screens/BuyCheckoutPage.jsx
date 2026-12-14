import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ClipboardPaste, Copy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/formatters';
import { BkashIcon, NagadIcon } from '../components/BrandIcons';

export function BuyCheckoutPage() {
  const { checkoutPkg, lang, setSubPage, placeBuyOrder, showToast, user } = useApp();
  const [trxId, setTrxId] = useState('');

  if (!checkoutPkg) {
    return null;
  }

  const isBkash = checkoutPkg.method === 'BKASH';
  const totalCredit = checkoutPkg.amount + checkoutPkg.bonusAmount;

  const copyAgentNumber = () => {
    const cleanNum = checkoutPkg.agentNumber.replace(/-/g, '');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(cleanNum).catch(() => {});
    }
    showToast(lang === 'bn' ? 'এজেন্ট নম্বর কপি করা হয়েছে' : 'Agent number copied');
  };

  const handlePasteTrxId = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          setTrxId(text.trim().toUpperCase());
          showToast(lang === 'bn' ? 'TrxID পেস্ট করা হয়েছে' : 'TrxID pasted');
          return;
        }
      }
      showToast(
        lang === 'bn' ? 'ক্লিপবোর্ডে কোনো TrxID পাওয়া যায়নি' : 'Clipboard is empty',
        'error'
      );
    } catch {
      showToast(
        lang === 'bn' ? 'অনুগ্রহ করে ম্যানুয়ালি TrxID পেস্ট করুন' : 'Please paste manually',
        'error'
      );
    }
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!trxId.trim() || trxId.trim().length < 5) {
      showToast(
        lang === 'bn'
          ? 'অনুগ্রহ করে সঠিক ট্রানজেকশন আইডি (TrxID) লিখুন'
          : 'Please enter a valid Transaction ID',
        'error'
      );
      return;
    }
    placeBuyOrder({
      pkg: checkoutPkg,
      trxId,
      senderNumber: user.phone || '01720000147',
    });
    setSubPage(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8]">
      {/* Full Page Header */}
      <header className="sticky top-0 z-30 h-[60px] bg-white border-b border-slate-100 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setSubPage(null)}
          className="p-1.5 -ml-1.5 rounded-full text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2]" />
        </button>

        <h1 className="text-[17px] font-bold text-slate-900">
          {lang === 'bn' ? 'নিরাপদ ক্রয় অর্ডার' : 'Secure Buy Order'}
        </h1>

        <div className="w-8" />
      </header>

      {/* Main Content */}
      <form
        onSubmit={handleConfirm}
        className="flex-1 flex flex-col justify-between px-4 pt-4 pb-6"
      >
        <div className="space-y-4">
          {/* Method & Amount Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 px-4 py-3.5 flex items-center gap-3 shadow-2xs">
            {isBkash ? (
              <BkashIcon className="w-10 h-10 rounded-xl" />
            ) : (
              <NagadIcon className="w-10 h-10 rounded-xl" />
            )}
            <div className="text-[16px] font-bold text-slate-900">
              {checkoutPkg.method} • {formatCurrency(checkoutPkg.amount, lang)}
            </div>
          </div>

          {/* 3-Step Payment Guide */}
          <div className="bg-white rounded-xl border border-slate-200/80 px-3 py-2.5 grid grid-cols-3 gap-1.5 text-center">
            {[
              { n: '1', t: lang === 'bn' ? 'নম্বর কপি' : 'Copy No.' },
              { n: '2', t: lang === 'bn' ? 'সেন্ড মানি' : 'Send Money' },
              { n: '3', t: lang === 'bn' ? 'TrxID দিন' : 'Enter TrxID' },
            ].map((step) => (
              <div key={step.n} className="flex items-center justify-center gap-1.5">
                <span
                  className={`w-4 h-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center shrink-0 ${
                    isBkash ? 'bg-[#E2136E]' : 'bg-[#F15A24]'
                  }`}
                >
                  {step.n}
                </span>
                <span className="text-[11px] font-semibold text-slate-700 truncate">
                  {step.t}
                </span>
              </div>
            ))}
          </div>

          {/* Agent Number & Bonus Info Card */}
          <div
            className={`rounded-2xl border p-4 space-y-3 ${
              isBkash
                ? 'bg-[#FDF2F7] border-[#E2136E]/60'
                : 'bg-[#FFF5EB] border-[#F15A24]/60'
            }`}
          >
            <div className="text-xs font-medium text-slate-600">
              {lang === 'bn'
                ? 'এজেন্ট নম্বর (Send Money):'
                : 'Agent Number (Send Money):'}
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[18px] font-bold text-slate-900 tracking-wide">
                {checkoutPkg.agentNumber}
              </span>

              <button
                type="button"
                onClick={copyAgentNumber}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D8E5A] hover:bg-[#0B784B] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'কপি করুন' : 'Copy'}</span>
              </button>
            </div>

            <div className="text-sm text-slate-700 pt-0.5">
              <span>{lang === 'bn' ? 'মোট পাবেন (বোনাস সহ): ' : 'Total (with bonus): '}</span>
              <span className="font-bold text-slate-900">
                {formatCurrency(totalCredit, lang)}
              </span>
            </div>

            <div>
              <span
                className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-md ${
                  isBkash
                    ? 'bg-[#E2136E]/10 text-[#B80D58]'
                    : 'bg-[#F15A24]/15 text-[#C2410C]'
                }`}
              >
                {lang === 'bn' ? 'সেন্ড মানি করুন' : 'Send Money'}
              </span>
            </div>
          </div>

          {/* TrxID Input Section with Paste Button */}
          <div className="pt-1">
            <label className="block text-sm font-bold text-slate-900 mb-2">
              {lang === 'bn'
                ? 'ট্রানজেকশন আইডি (TrxID)'
                : 'Transaction ID (TrxID)'}
            </label>

            <div className="relative flex items-center">
              <input
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: BGD78A91K2' : 'e.g. BGD78A91K2'}
                className="w-full bg-white pl-4 pr-20 py-3.5 rounded-2xl border border-slate-200 text-sm text-slate-900 uppercase placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
              />
              <button
                type="button"
                onClick={handlePasteTrxId}
                className="absolute right-2 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'পেস্ট' : 'Paste'}</span>
              </button>
            </div>

            <div className="mt-2.5 flex items-start gap-1.5 text-xs text-slate-600">
              <CheckCircle2 className="w-4 h-4 text-[#0D8E5A] shrink-0 mt-0.5" />
              <span>
                {lang === 'bn'
                  ? 'ডেমো মোডে যেকোনো 5+ অক্ষরের TrxID দিয়ে পরীক্ষা করতে পারবেন'
                  : 'In demo mode, you can test with any 5+ character TrxID'}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Full-Width Confirm Button */}
        <button
          type="submit"
          className={`w-full py-3.5 rounded-2xl text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer mt-8 ${
            isBkash
              ? 'bg-[#E2136E] hover:bg-[#C90F60] shadow-pink-600/20'
              : 'bg-[#F15A24] hover:bg-[#D94D1B] shadow-orange-600/20'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{lang === 'bn' ? 'অর্ডার কনফার্ম করুন' : 'Confirm Order'}</span>
        </button>
      </form>
    </div>
  );
}
