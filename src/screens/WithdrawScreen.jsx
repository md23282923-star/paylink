import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Check, Clock, Pencil, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WITHDRAW_AMOUNTS } from '../data/mockData';
import {
  formatCurrency,
  formatInteger,
  formatTimeCountdown,
  maskPhone,
} from '../utils/formatters';
import { BkashIcon, NagadIcon } from '../components/BrandIcons';

export function WithdrawScreen() {
  const {
    user,
    lang,
    navigateTab,
    openHistory,
    submitWithdraw,
    updateWalletNumbers,
    toggleAutoWithdraw,
  } = useApp();

  const [selectedAmount, setSelectedAmount] = useState(500);
  const [method, setMethod] = useState('BKASH'); // 'BKASH' | 'NAGAD'
  const [countdown, setCountdown] = useState(0);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [bkashInput, setBkashInput] = useState(user.bkashNumber || '');
  const [nagadInput, setNagadInput] = useState(user.nagadNumber || '');

  useEffect(() => {
    const updateTimer = () => {
      if (user.autoWithdraw && user.autoWithdrawEndsAt) {
        const diff = Math.max(0, Math.floor((user.autoWithdrawEndsAt - Date.now()) / 1000));
        setCountdown(diff);
      } else {
        setCountdown(0);
      }
    };
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [user.autoWithdraw, user.autoWithdrawEndsAt]);

  const handleSubmit = () => {
    const accountNumber = method === 'BKASH' ? user.bkashNumber : user.nagadNumber;
    submitWithdraw({
      amount: selectedAmount,
      method,
      accountNumber,
      autoWithdraw: user.autoWithdraw,
    });
  };

  const handleSaveNumbers = (e) => {
    e.preventDefault();
    updateWalletNumbers({ bkashNumber: bkashInput, nagadNumber: nagadInput });
    setEditModalOpen(false);
  };

  return (
    <div className="pb-28">
      {/* Custom Withdraw Header matching Image 2 */}
      <header className="sticky top-0 z-30 h-[60px] bg-white border-b border-slate-100 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigateTab('home')}
          className="p-1.5 -ml-1.5 rounded-full text-[#0D8E5A] hover:bg-emerald-50 transition-colors cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
        </button>

        <h1 className="text-[17px] font-bold text-slate-900">
          {lang === 'bn' ? 'উত্তোলন' : 'Withdraw'}
        </h1>

        <button
          type="button"
          onClick={() => openHistory('withdraw')}
          className="p-1.5 -mr-1.5 rounded-full text-[#0D8E5A] hover:bg-emerald-50 active:scale-95 transition cursor-pointer"
          aria-label="Withdraw History"
        >
          <Clock className="w-5 h-5 stroke-[2]" />
        </button>
      </header>

      <div className="px-4 pt-3.5 space-y-4">
        {/* Emerald Balance Hero Card */}
        <div className="paylink-hero-gradient rounded-[22px] p-5 text-white">
          <div className="flex items-center justify-between relative z-10">
            <span className="text-sm font-medium text-white/90">
              {lang === 'bn' ? 'অ্যাকাউন্টের ব্যালেন্স' : 'Account Balance'}
            </span>
            <div className="flex items-center gap-1 bg-white/18 border border-white/25 rounded-full px-3 py-1 text-[11px] font-medium backdrop-blur-xs">
              <Clock className="w-3 h-3" />
              <span>
                {lang === 'bn' ? '24 ঘন্টা পর পর উত্তোলন' : 'Withdraw every 24h'}
              </span>
            </div>
          </div>

          <div className="mt-3 text-[34px] font-extrabold tracking-tight leading-none tabular-nums drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)] relative z-10">
            {formatCurrency(user.balance, lang)}
          </div>
        </div>

        {/* Amount Selection Grid */}
        <div>
          <h2 className="text-[15px] font-bold text-slate-900 mb-2.5">
            {lang === 'bn' ? 'উত্তোলনের পরিমাণ নির্বাচন করুন' : 'Select Withdraw Amount'}
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {WITHDRAW_AMOUNTS.map((amt) => {
              const active = selectedAmount === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setSelectedAmount(amt)}
                  className={`py-2.5 px-2 rounded-full text-sm font-semibold border transition cursor-pointer active:scale-95 ${
                    active
                      ? 'border-[#0D8E5A] bg-emerald-50 text-[#0D8E5A] shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-200'
                  }`}
                >
                  {formatInteger(amt, lang)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Method & Saved Numbers */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[15px] font-bold text-slate-900">
              {lang === 'bn' ? 'উত্তোলনের মাধ্যম ও নাম্বার' : 'Method & Number'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setBkashInput(user.bkashNumber || '');
                setNagadInput(user.nagadNumber || '');
                setEditModalOpen(true);
              }}
              className="text-xs font-medium text-slate-500 hover:text-[#0D8E5A] cursor-pointer"
            >
              {lang === 'bn' ? 'সেট করা নাম্বার' : 'Saved Numbers'}
            </button>
          </div>

          <div className="space-y-2.5">
            {/* BKASH Row */}
            <div
              onClick={() => setMethod('BKASH')}
              className={`bg-white rounded-2xl p-3 flex items-center justify-between gap-2.5 border transition cursor-pointer ${
                method === 'BKASH'
                  ? 'border-[#0D8E5A] ring-1 ring-emerald-500/20'
                  : 'border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                    method === 'BKASH'
                      ? 'bg-[#0D8E5A] border-[#0D8E5A] text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {method === 'BKASH' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <BkashIcon className="w-6 h-6 rounded-md" />
                <span className="text-sm font-bold text-[#E2136E] tracking-wide">
                  BKASH
                </span>
              </div>

              <div className="flex-1 max-w-[165px] bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-1.5 text-center text-xs font-medium text-slate-600">
                {user.bkashNumber ? maskPhone(user.bkashNumber) : '017xxxxxxxx'}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setBkashInput(user.bkashNumber || '');
                  setNagadInput(user.nagadNumber || '');
                  setEditModalOpen(true);
                }}
                className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 text-slate-500 hover:text-[#0D8E5A] flex items-center justify-center cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* NAGAD Row */}
            <div
              onClick={() => setMethod('NAGAD')}
              className={`bg-white rounded-2xl p-3 flex items-center justify-between gap-2.5 border transition cursor-pointer ${
                method === 'NAGAD'
                  ? 'border-[#0D8E5A] ring-1 ring-emerald-500/20'
                  : 'border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                    method === 'NAGAD'
                      ? 'bg-[#0D8E5A] border-[#0D8E5A] text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {method === 'NAGAD' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <NagadIcon className="w-6 h-6 rounded-md" />
                <span className="text-sm font-bold text-[#F15A24] tracking-wide">
                  NAGAD
                </span>
              </div>

              <div className="flex-1 max-w-[165px] bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-1.5 text-center text-xs font-medium text-slate-600">
                {user.nagadNumber ? maskPhone(user.nagadNumber) : '018xxxxxxxx'}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setBkashInput(user.bkashNumber || '');
                  setNagadInput(user.nagadNumber || '');
                  setEditModalOpen(true);
                }}
                className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 text-slate-500 hover:text-[#0D8E5A] flex items-center justify-center cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Auto Withdraw Box matching Image 2 */}
        <div
          onClick={() => toggleAutoWithdraw(!user.autoWithdraw)}
          className="bg-emerald-50/75 border border-emerald-200/80 rounded-2xl p-3.5 cursor-pointer transition hover:bg-emerald-50"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                  user.autoWithdraw
                    ? 'bg-[#0D8E5A] border-[#0D8E5A] text-white'
                    : 'bg-white border-slate-300'
                }`}
              >
                {user.autoWithdraw && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
              <span className="text-sm font-bold text-slate-800">
                {lang === 'bn' ? 'অটো উইথড্র' : 'Auto Withdraw'}
              </span>
            </div>

            <div className="bg-white border border-emerald-200 rounded-full px-3 py-1 flex items-center gap-1.5 text-xs font-bold text-[#0D8E5A] tabular-nums shadow-2xs">
              <span
                className={`w-2 h-2 rounded-full ${
                  user.autoWithdraw ? 'bg-[#0D8E5A] animate-pulse' : 'bg-emerald-400'
                }`}
              />
              <span>{formatTimeCountdown(countdown)}</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
            {lang === 'bn'
              ? '* এতে ক্লিক করে রাখলে 24 ঘন্টা পূর্ণ হওয়ার সাথে সাথে অটোমেটিক রিকোয়েস্ট চলে যাবে।'
              : '* Keeping this checked will automatically submit your withdrawal request after 24 hours.'}
          </p>
        </div>

        {/* Withdraw Info Summary + Primary Submit Button */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1 text-xs text-slate-500">
            <span>
              {lang === 'bn'
                ? 'সর্বনিম্ন উত্তোলন ৳ 200 • চার্জ ৳ 0.00'
                : 'Min withdraw ৳ 200 • Fee ৳ 0.00'}
            </span>
            <span className="font-semibold text-[#0D8E5A]">
              {method} • {formatInteger(selectedAmount, lang)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full py-3.5 rounded-2xl bg-[#0D8E5A] hover:bg-[#0B784B] text-white font-bold text-[15px] shadow-md shadow-emerald-600/20 transition-colors cursor-pointer"
          >
            {lang === 'bn' ? 'জমা দিন' : 'Submit'}
          </button>
        </div>
      </div>

      {/* Edit Wallet Numbers Modal */}
      {editModalOpen &&
        createPortal(
          <div className="paylink-backdrop-enter fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="paylink-sheet-enter bg-white w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-base">
                  {lang === 'bn' ? 'উত্তোলনের নাম্বার সেট করুন' : 'Set Withdrawal Numbers'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="p-1.5 rounded-full bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveNumbers} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#E2136E] mb-1">
                    BKASH {lang === 'bn' ? 'পার্সোনাল নাম্বার' : 'Personal Number'}
                  </label>
                  <input
                    type="tel"
                    value={bkashInput}
                    onChange={(e) => setBkashInput(e.target.value)}
                    placeholder="017xxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D8E5A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#F15A24] mb-1">
                    NAGAD {lang === 'bn' ? 'পার্সোনাল নাম্বার' : 'Personal Number'}
                  </label>
                  <input
                    type="tel"
                    value={nagadInput}
                    onChange={(e) => setNagadInput(e.target.value)}
                    placeholder="018xxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D8E5A]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0D8E5A] hover:bg-[#0B784B] text-white font-semibold text-sm cursor-pointer"
                >
                  {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Numbers'}
                </button>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
