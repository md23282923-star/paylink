import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Check, Clock, Plus, Trash2, X } from 'lucide-react';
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
    transactions,
    withdrawalAccounts,
    lang,
    navigateTab,
    openHistory,
    submitWithdraw,
    addWithdrawalAccount,
    deleteWithdrawalAccount,
    toggleAutoWithdraw,
    showToast,
  } = useApp();

  const [selectedAmount, setSelectedAmount] = useState(500);
  const [method, setMethod] = useState('BKASH'); // 'BKASH' | 'NAGAD'
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const [countdown, setCountdown] = useState(0);
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [newMethod, setNewMethod] = useState('BKASH');
  const [newNumber, setNewNumber] = useState('');
  const [savingNumber, setSavingNumber] = useState(false);
  const autoFiredRef = useRef(false);

  const bkashAccounts = useMemo(
    () => withdrawalAccounts.filter((w) => w.method === 'BKASH'),
    [withdrawalAccounts]
  );
  const nagadAccounts = useMemo(
    () => withdrawalAccounts.filter((w) => w.method === 'NAGAD'),
    [withdrawalAccounts]
  );
  const activeAccounts = method === 'BKASH' ? bkashAccounts : nagadAccounts;

  const selectedAccount = useMemo(() => {
    const byId = activeAccounts.find((w) => w.id === selectedAccountId);
    return byId || activeAccounts[0] || null;
  }, [activeAccounts, selectedAccountId]);

  // 24-hour unlock target based on latest completed buy task
  const unlockAtMs = useMemo(() => {
    const buyTxs = transactions.filter((t) => t.type === 'buy' && t.status === 'completed');
    if (buyTxs.length === 0) return null;
    const latestMs = Math.max(...buyTxs.map((t) => new Date(t.createdAt).getTime()));
    return latestMs + 24 * 60 * 60 * 1000;
  }, [transactions]);

  const isLocked24h = Boolean(unlockAtMs && unlockAtMs > Date.now());

  useEffect(() => {
    const tick = () => {
      if (unlockAtMs && unlockAtMs > Date.now()) {
        setCountdown(Math.floor((unlockAtMs - Date.now()) / 1000));
        autoFiredRef.current = false;
      } else {
        setCountdown(0);
        // Trigger Auto Withdraw automatically once 24h completes
        if (
          user.autoWithdraw &&
          unlockAtMs &&
          !autoFiredRef.current &&
          user.balance >= selectedAmount &&
          selectedAccount?.account_number
        ) {
          autoFiredRef.current = true;
          submitWithdraw({
            amount: selectedAmount,
            method,
            accountNumber: selectedAccount.account_number,
            autoWithdraw: false,
            isAuto: true,
          });
        }
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [unlockAtMs, user.autoWithdraw, user.balance, selectedAmount, selectedAccount, method]);

  const handleSubmit = () => {
    const accountNumber = selectedAccount?.account_number || '';
    if (!accountNumber) {
      showToast(
        lang === 'bn'
          ? `প্রথমে একটি ${method} নাম্বার সেটআপ করুন`
          : `Please set up a ${method} number first`,
        'error'
      );
      setNewMethod(method);
      setSetupModalOpen(true);
      return;
    }
    submitWithdraw({
      amount: selectedAmount,
      method,
      accountNumber,
      autoWithdraw: user.autoWithdraw,
      isAuto: false,
    });
  };

  const handleAddNumber = async (e) => {
    e.preventDefault();
    if (savingNumber) return;
    setSavingNumber(true);
    try {
      const ok = await addWithdrawalAccount({ method: newMethod, accountNumber: newNumber });
      if (ok) {
        setNewNumber('');
        setMethod(newMethod);
      }
    } finally {
      setSavingNumber(false);
    }
  };

  return (
    <div className="pb-28">
      {/* Header */}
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
          className="p-1.5 -mr-1.5 rounded-full text-[#0D8E5A] hover:bg-emerald-50 transition-colors cursor-pointer"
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
                  className={`py-2.5 px-2 rounded-full text-sm font-semibold border transition cursor-pointer ${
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

        {/* Number Setup & Method Selector */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">
                {lang === 'bn' ? 'উত্তোলনের মাধ্যম ও নাম্বার' : 'Method & Numbers'}
              </h2>
              <p className="text-[11px] text-slate-500">
                {lang === 'bn'
                  ? `মোট সেট করা নাম্বার: ${withdrawalAccounts.length} টি`
                  : `Total saved numbers: ${withdrawalAccounts.length}`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setNewMethod(method);
                setSetupModalOpen(true);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0D8E5A] hover:bg-[#0B784B] text-white text-xs font-semibold shadow-2xs cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'নাম্বার সেটআপ' : 'Add Number'}</span>
            </button>
          </div>

          {/* BKASH / NAGAD Switcher */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMethod('BKASH');
                setSelectedAccountId(null);
              }}
              className={`bg-white rounded-2xl p-3 flex items-center justify-between border transition cursor-pointer ${
                method === 'BKASH'
                  ? 'border-[#0D8E5A] ring-1 ring-emerald-500/20'
                  : 'border-slate-200/80'
              }`}
            >
              <div className="flex items-center gap-2">
                <BkashIcon className="w-6 h-6 rounded-md" />
                <span className="text-sm font-bold text-[#E2136E]">BKASH</span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-pink-50 text-[#E2136E]">
                {bkashAccounts.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMethod('NAGAD');
                setSelectedAccountId(null);
              }}
              className={`bg-white rounded-2xl p-3 flex items-center justify-between border transition cursor-pointer ${
                method === 'NAGAD'
                  ? 'border-[#0D8E5A] ring-1 ring-emerald-500/20'
                  : 'border-slate-200/80'
              }`}
            >
              <div className="flex items-center gap-2">
                <NagadIcon className="w-6 h-6 rounded-md" />
                <span className="text-sm font-bold text-[#F15A24]">NAGAD</span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-[#F15A24]">
                {nagadAccounts.length}
              </span>
            </button>
          </div>

          {/* Saved Numbers for selected method */}
          {activeAccounts.length === 0 ? (
            <button
              type="button"
              onClick={() => {
                setNewMethod(method);
                setSetupModalOpen(true);
              }}
              className="w-full bg-white rounded-2xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 hover:border-[#0D8E5A] cursor-pointer"
            >
              {lang === 'bn'
                ? `কোনো ${method} নাম্বার সেট করা নেই — সেট করতে এখানে চাপুন`
                : `No ${method} number saved — tap to add one`}
            </button>
          ) : (
            <div className="space-y-2">
              {activeAccounts.map((acc) => {
                const isSelected = selectedAccount?.id === acc.id;
                return (
                  <div
                    key={acc.id}
                    onClick={() => setSelectedAccountId(acc.id)}
                    className={`bg-white rounded-2xl px-3.5 py-3 flex items-center justify-between gap-2.5 border transition cursor-pointer ${
                      isSelected
                        ? 'border-[#0D8E5A] ring-1 ring-emerald-500/20'
                        : 'border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                          isSelected
                            ? 'bg-[#0D8E5A] border-[#0D8E5A] text-white'
                            : 'bg-white border-slate-300'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <span className="text-sm font-bold text-slate-800 tabular-nums">
                        {maskPhone(acc.account_number)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteWithdrawalAccount(acc.id);
                      }}
                      aria-label="Delete number"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Auto Withdraw Box with 24h Task Countdown */}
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
                  user.autoWithdraw || isLocked24h
                    ? 'bg-[#0D8E5A] animate-pulse'
                    : 'bg-emerald-400'
                }`}
              />
              <span>{formatTimeCountdown(countdown)}</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
            {isLocked24h
              ? lang === 'bn'
                ? '* টাস্ক কেনার 24 ঘন্টা পূর্ণ হলেই অটো উইথড্র অথবা শিডিউল করা ম্যানুয়াল রিকোয়েস্ট অ্যাডমিন প্যানেলে চলে যাবে।'
                : '* Once 24 hours pass since your task purchase, auto or scheduled withdraw sends to Admin.'
              : lang === 'bn'
                ? '* এতে টিক দিয়ে রাখলে নতুন টাস্ক কেনার 24 ঘন্টা পূর্ণ হওয়ার সাথে সাথে অটোমেটিক রিকোয়েস্ট চলে যাবে।'
                : '* Keeping this checked automatically submits your withdraw 24h after buying a task.'}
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
            {isLocked24h
              ? lang === 'bn'
                ? 'শিডিউল উত্তোলন জমা দিন'
                : 'Schedule Withdraw'
              : lang === 'bn'
                ? 'জমা দিন'
                : 'Submit'}
          </button>
        </div>
      </div>

      {/* Add Multiple Unique Withdrawal Numbers Modal */}
      {setupModalOpen &&
        createPortal(
          <div className="paylink-backdrop-enter fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="paylink-sheet-enter bg-white w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {lang === 'bn' ? 'নাম্বার সেটআপ করুন' : 'Setup Payout Number'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {lang === 'bn'
                      ? `মোট সেট করা নাম্বার: ${withdrawalAccounts.length} টি (একটি নাম্বার এক অ্যাকাউন্টেই চলবে)`
                      : `Total saved: ${withdrawalAccounts.length} (each number is unique per account)`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSetupModalOpen(false)}
                  className="p-1.5 rounded-full bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddNumber} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewMethod('BKASH')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer ${
                      newMethod === 'BKASH'
                        ? 'border-[#E2136E] bg-pink-50 text-[#E2136E]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <BkashIcon className="w-5 h-5 rounded-sm" />
                    <span>BKASH</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewMethod('NAGAD')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer ${
                      newMethod === 'NAGAD'
                        ? 'border-[#F15A24] bg-orange-50 text-[#F15A24]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <NagadIcon className="w-5 h-5 rounded-sm" />
                    <span>NAGAD</span>
                  </button>
                </div>

                <input
                  type="tel"
                  required
                  value={newNumber}
                  onChange={(e) => setNewNumber(e.target.value)}
                  placeholder={lang === 'bn' ? '017XXXXXXXX' : '017XXXXXXXX'}
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:border-[#0D8E5A]"
                />

                <button
                  type="submit"
                  disabled={savingNumber}
                  className="w-full py-3 rounded-xl bg-[#0D8E5A] hover:bg-[#0B784B] disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
                >
                  {savingNumber
                    ? lang === 'bn'
                      ? 'সংরক্ষণ হচ্ছে...'
                      : 'Saving...'
                    : lang === 'bn'
                      ? '+ নাম্বার যুক্ত করুন'
                      : '+ Add Number'}
                </button>
              </form>

              {withdrawalAccounts.length > 0 && (
                <div className="max-h-40 overflow-y-auto space-y-2 pt-2 border-t border-slate-100">
                  {withdrawalAccounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex items-center justify-between bg-slate-50 border border-slate-200/70 rounded-xl px-3 py-2"
                    >
                      <div className="flex items-center gap-2">
                        {acc.method === 'BKASH' ? (
                          <BkashIcon className="w-5 h-5 rounded-sm" />
                        ) : (
                          <NagadIcon className="w-5 h-5 rounded-sm" />
                        )}
                        <span className="text-xs font-bold text-slate-800 tabular-nums">
                          {acc.account_number}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteWithdrawalAccount(acc.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
