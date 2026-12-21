import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ClipboardPaste, Clock, Copy, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/formatters';
import { BkashIcon, NagadIcon } from '../components/BrandIcons';
import { formatMmSs } from '../services/orderService';

export function BuyCheckoutPage() {
  const {
    checkoutPkg,
    lang,
    setSubPage,
    placeBuyOrder,
    cancelLockedOrder,
    showToast,
    user,
  } = useApp();
  const [trxId, setTrxId] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!checkoutPkg) {
    return null;
  }

  const secondsLeft = checkoutPkg.expiresAt
    ? Math.max(0, Math.floor((checkoutPkg.expiresAt - nowMs) / 1000))
    : 600;
  const isExpired = Boolean(checkoutPkg.expiresAt && secondsLeft <= 0);

  const isBkash = checkoutPkg.method === 'BKASH';

  const copyAgentNumber = () => {
    const cleanNum = checkoutPkg.agentNumber.replace(/-/g, '');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(cleanNum).catch(() => {});
    }
    showToast(lang === 'bn' ? 'সেন্ড মানি নম্বর কপি করা হয়েছে' : 'Send Money number copied');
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
    if (isExpired) {
      showToast(
        lang === 'bn'
          ? 'অর্ডারের 10 মিনিট সময় শেষ! অনুগ্রহ করে নতুন অর্ডার নিন।'
          : 'Order lock expired! Please pick a new order.',
        'error'
      );
      return;
    }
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
          <div className="bg-white rounded-2xl border border-slate-200/80 px-4 py-3.5 flex items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3 min-w-0">
              {isBkash ? (
                <BkashIcon className="w-10 h-10 rounded-xl shrink-0" />
              ) : (
                <NagadIcon className="w-10 h-10 rounded-xl shrink-0" />
              )}
              <div className="text-[16px] font-bold text-slate-900 truncate tabular-nums">
                {checkoutPkg.method} • {formatCurrency(checkoutPkg.amount, lang)}
              </div>
            </div>
            <div
              className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold tabular-nums ${
                isExpired
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-emerald-50 text-[#059669]'
              }`}
            >
              {isExpired ? <Clock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
              <span>{isExpired ? (lang === 'bn' ? 'মেয়াদ শেষ' : 'Expired') : formatMmSs(secondsLeft)}</span>
            </div>
          </div>

          {/* Reservation Lock Notice */}
          <div
            className={`rounded-xl px-3 py-2 text-[11px] font-medium flex items-center justify-between gap-2 ${
              isExpired
                ? 'bg-rose-50 border border-rose-200 text-rose-700'
                : 'bg-emerald-50/80 border border-emerald-200/70 text-emerald-800'
            }`}
          >
            <span>
              {isExpired
                ? lang === 'bn'
                  ? 'এই অর্ডারের 10 মিনিট সময় শেষ হয়ে গেছে।'
                  : 'Your 10-minute reservation has expired.'
                : lang === 'bn'
                  ? `অর্ডারটি আপনার জন্য ${formatMmSs(secondsLeft)} পর্যন্ত সংরক্ষিত আছে`
                  : `Order reserved for you for ${formatMmSs(secondsLeft)}`}
            </span>
            <button
              type="button"
              onClick={cancelLockedOrder}
              className="shrink-0 font-bold underline cursor-pointer"
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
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

          {/* Send Money Number Card */}
          <div
            className={`rounded-2xl border p-5 space-y-3.5 shadow-xs ${
              isBkash
                ? 'bg-[#FDF2F7] border-[#E2136E]/60'
                : 'bg-[#FFF5EB] border-[#F15A24]/60'
            }`}
          >
            <div
              className={`text-xl font-black tracking-wide uppercase ${
                isBkash ? 'text-[#E2136E]' : 'text-[#F15A24]'
              }`}
            >
              Send Money
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[23px] font-extrabold text-slate-900 tracking-wide tabular-nums">
                {checkoutPkg.agentNumber}
              </span>

              <button
                type="button"
                onClick={copyAgentNumber}
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D8E5A] hover:bg-[#0B784B] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'কপি করুন' : 'Copy'}</span>
              </button>
            </div>

            <div
              className={`pt-2.5 border-t flex items-center justify-between text-sm ${
                isBkash ? 'border-[#E2136E]/15' : 'border-[#F15A24]/15'
              }`}
            >
              <span className="text-slate-600 font-medium">
                {lang === 'bn' ? 'সেন্ড মানি করবেন:' : 'Send Money Amount:'}
              </span>
              <span className="text-base font-extrabold text-slate-900 tabular-nums">
                {formatCurrency(checkoutPkg.amount, lang)}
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
