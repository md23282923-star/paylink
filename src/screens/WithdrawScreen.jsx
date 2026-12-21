import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Clock, Loader2, Pencil, Plus, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WITHDRAW_AMOUNTS } from '../data/mockData';
import {
  formatCurrency,
  formatInteger,
  formatTimeCountdown,
} from '../utils/formatters';
import { BkashIcon, NagadIcon } from '../components/BrandIcons';

export function WalletSetupPage() {
  const {
    withdrawalAccounts,
    onlineWallets,
    setWalletOnline,
    addWithdrawalAccount,
    setSubPage,
    lang,
  } = useApp();

  const [newMethod, setNewMethod] = useState('BKASH');
  const [newNumber, setNewNumber] = useState('');
  const [savingNumber, setSavingNumber] = useState(false);
  const [loadingWalletId, setLoadingWalletId] = useState(null);

  const bkashAccounts = useMemo(
    () => withdrawalAccounts.filter((w) => w.method === 'BKASH'),
    [withdrawalAccounts]
  );
  const nagadAccounts = useMemo(
    () => withdrawalAccounts.filter((w) => w.method === 'NAGAD'),
    [withdrawalAccounts]
  );

  const onlineBkash =
    bkashAccounts.find((w) => w.id === onlineWallets?.BKASH) || bkashAccounts[0] || null;
  const onlineNagad =
    nagadAccounts.find((w) => w.id === onlineWallets?.NAGAD) || nagadAccounts[0] || null;

  const sortedAccounts = useMemo(() => {
    const isAccOnline = (acc) =>
      (acc.method === 'BKASH' ? onlineBkash?.id : onlineNagad?.id) === acc.id;
    return [...withdrawalAccounts].sort((a, b) => Number(isAccOnline(b)) - Number(isAccOnline(a)));
  }, [withdrawalAccounts, onlineBkash?.id, onlineNagad?.id]);

  const handleGoOnline = (acc) => {
    if (loadingWalletId) return;
    setLoadingWalletId(acc.id);
    setTimeout(() => {
      setWalletOnline(acc);
      setLoadingWalletId(null);
    }, 950);
  };

  const handleAddNumber = async (e) => {
    e.preventDefault();
    if (savingNumber) return;
    setSavingNumber(true);
    try {
      const ok = await addWithdrawalAccount({
        method: newMethod,
        accountNumber: newNumber,
      });
      if (ok) {
        setNewNumber('');
      }
    } finally {
      setSavingNumber(false);
    }
  };

  return (
    <div className="pb-28 min-h-screen bg-[#F7F9F8]">
      <header className="sticky top-0 z-30 h-[60px] bg-white border-b border-slate-100 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setSubPage(null)}
          className="p-1.5 -ml-1.5 rounded-full text-[#0D8E5A] hover:bg-emerald-50 transition-colors cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
        </button>

        <h1 className="text-[17px] font-bold text-slate-900">
          {lang === 'bn' ? 'ওয়ালেট যোগ করুন' : 'Add Wallet'}
        </h1>

        <div className="w-8" />
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Add New Wallet Card at the Top */}
        <form
          onSubmit={handleAddNumber}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3.5"
        >
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {lang === 'bn' ? 'নতুন ওয়ালেট যোগ করুন' : 'Add New Wallet'}
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {lang === 'bn'
                ? 'একবার নাম্বার যোগ করলে আর ডিলিট করা যাবে না'
                : 'Numbers are permanent once added'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setNewMethod('BKASH')}
              className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                newMethod === 'BKASH'
                  ? 'border-[#0D8E5A] bg-emerald-50 text-[#0D8E5A]'
                  : 'border-slate-200 text-slate-600'
              }`}
            >
              <BkashIcon className="w-5 h-5 rounded-sm" />
              <span>BKASH</span>
            </button>
            <button
              type="button"
              onClick={() => setNewMethod('NAGAD')}
              className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                newMethod === 'NAGAD'
                  ? 'border-[#0D8E5A] bg-emerald-50 text-[#0D8E5A]'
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
            placeholder="017XXXXXXXX"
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
                ? '+ ওয়ালেট যোগ করুন'
                : '+ Add Wallet'}
          </button>
        </form>

        {/* Saved Wallets List (Online = Green at top, Offline = Red) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-900">
              {lang === 'bn' ? 'সব সেট করা ওয়ালেট' : 'All Saved Wallets'}
            </h2>
            <span className="text-[11px] font-semibold text-slate-500">
              {lang === 'bn'
                ? `মোট: ${withdrawalAccounts.length} টি`
                : `Total: ${withdrawalAccounts.length}`}
            </span>
          </div>

          {sortedAccounts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-6 text-center space-y-1.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0D8E5A] flex items-center justify-center mx-auto">
                <Wallet className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-700">
                {lang === 'bn' ? 'এখনো কোনো ওয়ালেট যোগ করা হয়নি' : 'No wallet added yet'}
              </p>
              <p className="text-[11px] text-slate-500">
                {lang === 'bn'
                  ? 'উপরের ফর্ম থেকে আপনার বিকাশ বা নগদ নাম্বার যোগ করুন'
                  : 'Add your bKash or Nagad number above'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {sortedAccounts.map((acc) => {
                const isOnline =
                  (acc.method === 'BKASH' ? onlineBkash?.id : onlineNagad?.id) === acc.id;
                const isLoadingThis = loadingWalletId === acc.id;
                const isBkash = acc.method === 'BKASH';
                return (
                  <div
                    key={acc.id}
                    className={`w-full bg-white rounded-2xl p-3.5 border flex items-center justify-between gap-3 shadow-2xs transition ${
                      isOnline
                        ? 'border-[#0D8E5A] ring-1 ring-emerald-500/20 bg-emerald-50/20'
                        : 'border-rose-200/80'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isBkash ? (
                        <BkashIcon className="w-10 h-10 rounded-xl shrink-0" />
                      ) : (
                        <NagadIcon className="w-10 h-10 rounded-xl shrink-0" />
                      )}
                      <div className="min-w-0">
                        <span
                          className={`text-[11px] font-extrabold uppercase tracking-wide ${
                            isBkash ? 'text-[#E2136E]' : 'text-[#F15A24]'
                          }`}
                        >
                          {acc.method}
                        </span>
                        <div className="text-[15px] font-extrabold text-slate-900 tabular-nums mt-0.5 truncate">
                          {acc.account_number}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isOnline || Boolean(loadingWalletId)}
                      onClick={() => !isOnline && handleGoOnline(acc)}
                      className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition cursor-pointer ${
                        isLoadingThis
                          ? 'bg-amber-50 border-amber-300 text-amber-700'
                          : isOnline
                            ? 'bg-emerald-50 border-emerald-300 text-[#059669] cursor-default'
                            : 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                      }`}
                    >
                      {isLoadingThis ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>{lang === 'bn' ? 'সেট হচ্ছে...' : 'Loading...'}</span>
                        </>
                      ) : (
                        <>
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isOnline ? 'bg-[#059669] animate-pulse' : 'bg-rose-500'
                            }`}
                          />
                          <span>
                            {isOnline
                              ? lang === 'bn'
                                ? 'অনলাইন'
                                : 'Online'
                              : lang === 'bn'
                                ? 'অফলাইন'
                                : 'Offline'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function WithdrawScreen() {
  const {
    user,
    transactions,
    withdrawalAccounts,
    onlineWallets,
    lang,
    navigateTab,
    openHistory,
    setSubPage,
    submitWithdraw,
    toggleAutoWithdraw,
    showToast,
  } = useApp();

  const [amountInput, setAmountInput] = useState('500');
  const selectedAmount = Number(amountInput) || 0;
  const [method, setMethod] = useState('BKASH'); // 'BKASH' | 'NAGAD'
  const [nowMs, setNowMs] = useState(() => Date.now());
  const autoFiredForMsRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const bkashAccounts = useMemo(
    () => withdrawalAccounts.filter((w) => w.method === 'BKASH'),
    [withdrawalAccounts]
  );
  const nagadAccounts = useMemo(
    () => withdrawalAccounts.filter((w) => w.method === 'NAGAD'),
    [withdrawalAccounts]
  );

  const selectedBkash = useMemo(
    () => bkashAccounts.find((w) => w.id === onlineWallets?.BKASH) || bkashAccounts[0] || null,
    [onlineWallets?.BKASH, bkashAccounts]
  );

  const selectedNagad = useMemo(
    () => nagadAccounts.find((w) => w.id === onlineWallets?.NAGAD) || nagadAccounts[0] || null,
    [onlineWallets?.NAGAD, nagadAccounts]
  );

  const selectedAccount = method === 'BKASH' ? selectedBkash : selectedNagad;

  // Compute 24h locked vs unlocked balance from completed buy tasks
  const { lockedBalance, unlockedBalance, nextUnlockAtMs } = useMemo(() => {
    const DAY_MS = 24 * 60 * 60 * 1000;
    let locked = 0;
    let earliestPendingUnlock = null;

    for (const tx of transactions) {
      if (tx.type === 'buy' && tx.status === 'completed') {
        const unlockAt = new Date(tx.createdAt).getTime() + DAY_MS;
        if (unlockAt > nowMs) {
          locked += Number(tx.amount || 0) + Number(tx.bonus || 0);
          if (!earliestPendingUnlock || unlockAt < earliestPendingUnlock) {
            earliestPendingUnlock = unlockAt;
          }
        }
      }
    }

    const totalBal = Number(user.balance || 0);
    const lockedClamped = Math.min(totalBal, Number(locked.toFixed(2)));
    const unlocked = Math.max(0, Number((totalBal - lockedClamped).toFixed(2)));

    return {
      lockedBalance: lockedClamped,
      unlockedBalance: unlocked,
      nextUnlockAtMs: earliestPendingUnlock,
    };
  }, [transactions, nowMs, user.balance]);

  const countdown = nextUnlockAtMs
    ? Math.max(0, Math.floor((nextUnlockAtMs - nowMs) / 1000))
    : 0;

  // Auto Withdraw: once 24h completes and unlockedBalance >= 200, auto-submit unlocked balance
  useEffect(() => {
    if (
      user.autoWithdraw &&
      countdown === 0 &&
      unlockedBalance >= 200 &&
      selectedAccount?.account_number &&
      autoFiredForMsRef.current !== unlockedBalance
    ) {
      autoFiredForMsRef.current = unlockedBalance;
      submitWithdraw({
        amount: unlockedBalance,
        method,
        accountNumber: selectedAccount.account_number,
        autoWithdraw: false,
        isAuto: true,
      });
    }
  }, [
    user.autoWithdraw,
    countdown,
    unlockedBalance,
    selectedAccount,
    method,
    submitWithdraw,
  ]);

  const handleManualSubmit = () => {
    const accountNumber = selectedAccount?.account_number || '';
    if (!accountNumber) {
      showToast(
        lang === 'bn'
          ? `প্রথমে একটি ${method} ওয়ালেট যোগ করুন`
          : `Please add a ${method} wallet first`,
        'error'
      );
      setSubPage('add-wallet');
      return;
    }

    if (!Number.isFinite(selectedAmount) || selectedAmount < 200) {
      showToast(
        lang === 'bn'
          ? 'সর্বনিম্ন উত্তোলন পরিমাণ ৳ 200'
          : 'Minimum withdraw amount is ৳ 200',
        'error'
      );
      return;
    }

    if (unlockedBalance < selectedAmount) {
      showToast(
        lang === 'bn'
          ? `উত্তোলনযোগ্য ব্যালেন্স ৳${unlockedBalance.toFixed(2)} — 24 ঘন্টা পূর্ণ হলে ব্যালেন্স আনলক হবে!`
          : `Unlocked balance is ৳${unlockedBalance.toFixed(2)} — wait 24h to unlock!`,
        'error'
      );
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

  const selectMethodRow = (targetMethod) => {
    setMethod(targetMethod);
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

      <div className="px-4 pt-3 space-y-3.5">
        {/* Emerald Balance Hero Card */}
        <div className="paylink-hero-gradient rounded-[22px] p-4.5 text-white">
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

          <div className="mt-2.5 text-[32px] font-extrabold tracking-tight leading-none tabular-nums drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)] relative z-10">
            {formatCurrency(user.balance, lang)}
          </div>

          <div className="mt-3 pt-2.5 border-t border-white/20 flex items-center justify-between text-[11px] text-white/90 relative z-10 tabular-nums">
            <span>
              {lang === 'bn' ? 'উত্তোলনযোগ্য:' : 'Withdrawable:'}{' '}
              <strong className="text-white">{formatCurrency(unlockedBalance, lang)}</strong>
            </span>
            {lockedBalance > 0 && (
              <span>
                {lang === 'bn' ? 'লকড (24h):' : 'Locked (24h):'}{' '}
                <strong className="text-white">{formatCurrency(lockedBalance, lang)}</strong>
              </span>
            )}
          </div>
        </div>

        {/* Amount Selection Grid (6 pills = 2 rows + manual input) */}
        <div>
          <h2 className="text-[15px] font-bold text-slate-900 mb-2">
            {lang === 'bn' ? 'উত্তোলনের পরিমাণ নির্বাচন করুন' : 'Select Withdraw Amount'}
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {WITHDRAW_AMOUNTS.map((amt) => {
              const active = selectedAmount === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmountInput(String(amt))}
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

          {/* Manual Amount Input Box */}
          <div className="mt-2.5 relative flex items-center">
            <span className="absolute left-3.5 text-sm font-extrabold text-[#0D8E5A]">৳</span>
            <input
              type="number"
              min="200"
              step="any"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder={
                lang === 'bn' ? 'অন্য পরিমাণ লিখুন (সর্বনিম্ন 200)' : 'Enter custom amount (min 200)'
              }
              className="w-full bg-white pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 tabular-nums placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:border-[#0D8E5A]"
            />
          </div>
        </div>

        {/* Method & Numbers + Auto Withdraw Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-bold text-slate-900">
              {lang === 'bn' ? 'উত্তোলনের মাধ্যম ও নাম্বার' : 'Method & Numbers'}
            </h2>
          </div>

          {/* BKASH Row */}
          <div
            onClick={() => selectMethodRow('BKASH', selectedBkash)}
            className={`rounded-2xl px-3 py-2.5 border flex items-center justify-between gap-2 transition cursor-pointer ${
              method === 'BKASH'
                ? 'border-[#0D8E5A] bg-white ring-1 ring-emerald-500/15'
                : 'border-slate-200/90 bg-slate-50/40'
            }`}
          >
            <div className="flex items-center gap-2.5 shrink-0">
              <div
                className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                  method === 'BKASH'
                    ? 'bg-[#0D8E5A] border-[#0D8E5A] text-white'
                    : 'bg-white border-slate-300'
                }`}
              >
                {method === 'BKASH' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
              <BkashIcon className="w-6 h-6 rounded-md shrink-0" />
              <span className="text-xs font-extrabold text-[#E2136E] tracking-wide">
                BKASH
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSubPage('add-wallet');
              }}
              className="flex-1 max-w-[155px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-center text-xs font-semibold text-slate-700 tabular-nums truncate cursor-pointer"
            >
              {selectedBkash
                ? selectedBkash.account_number
                : lang === 'bn'
                  ? 'ওয়ালেট যোগ করুন'
                  : 'Add Wallet'}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSubPage('add-wallet');
              }}
              aria-label="Open Wallet Page"
              className="w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-[#0D8E5A] hover:text-[#0D8E5A] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* NAGAD Row */}
          <div
            onClick={() => selectMethodRow('NAGAD', selectedNagad)}
            className={`rounded-2xl px-3 py-2.5 border flex items-center justify-between gap-2 transition cursor-pointer ${
              method === 'NAGAD'
                ? 'border-[#0D8E5A] bg-white ring-1 ring-emerald-500/15'
                : 'border-slate-200/90 bg-slate-50/40'
            }`}
          >
            <div className="flex items-center gap-2.5 shrink-0">
              <div
                className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                  method === 'NAGAD'
                    ? 'bg-[#0D8E5A] border-[#0D8E5A] text-white'
                    : 'bg-white border-slate-300'
                }`}
              >
                {method === 'NAGAD' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
              <NagadIcon className="w-6 h-6 rounded-md shrink-0" />
              <span className="text-xs font-extrabold text-[#F15A24] tracking-wide">
                NAGAD
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSubPage('add-wallet');
              }}
              className="flex-1 max-w-[155px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-center text-xs font-semibold text-slate-700 tabular-nums truncate cursor-pointer"
            >
              {selectedNagad
                ? selectedNagad.account_number
                : lang === 'bn'
                  ? 'ওয়ালেট যোগ করুন'
                  : 'Add Wallet'}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSubPage('add-wallet');
              }}
              aria-label="Open Wallet Page"
              className="w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-[#0D8E5A] hover:text-[#0D8E5A] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Add Wallet Button between NAGAD row and Auto Withdraw */}
          <button
            type="button"
            onClick={() => setSubPage('add-wallet')}
            className="w-full py-2.5 rounded-xl border border-dashed border-[#0D8E5A]/60 bg-emerald-50/50 hover:bg-emerald-50 text-[#0D8E5A] text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'bn' ? 'ওয়ালেট যোগ করুন' : 'Add Wallet'}</span>
          </button>

          {/* Auto Withdraw Box */}
          <div
            onClick={() => toggleAutoWithdraw(!user.autoWithdraw)}
            className="bg-[#F0FDF4] border border-emerald-200/90 rounded-2xl p-3.5 cursor-pointer transition hover:bg-emerald-50"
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
                <span className="text-sm font-bold text-slate-900">
                  {lang === 'bn' ? 'অটো উইথড্র' : 'Auto Withdraw'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-white border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold text-[#0D8E5A] tabular-nums shadow-2xs">
                <span
                  className={`w-2 h-2 rounded-full ${
                    countdown > 0 ? 'bg-[#0D8E5A] animate-pulse' : 'bg-emerald-400'
                  }`}
                />
                <span>{formatTimeCountdown(countdown)}</span>
              </div>
            </div>

            <p className="text-[11px] text-[#047857] mt-2 leading-relaxed">
              {lang === 'bn'
                ? "* টিক দিলে 24 ঘন্টা পর ব্যালেন্স অটো উত্তোলন হবে; অথবা 24 ঘন্টা পর 'জমা দিন' চাপুন।"
                : "* Check to auto-withdraw after 24h; or tap 'Submit' after 24h."}
            </p>
          </div>
        </div>

        {/* Bottom Primary CTA Button */}
        <button
          type="button"
          onClick={handleManualSubmit}
          className="w-full py-3.5 rounded-2xl bg-[#0D8E5A] hover:bg-[#0B784B] text-white font-bold text-[15px] shadow-md shadow-emerald-600/20 transition-colors cursor-pointer"
        >
          {lang === 'bn' ? 'জমা দিন' : 'Submit'}
        </button>
      </div>
    </div>
  );
}
