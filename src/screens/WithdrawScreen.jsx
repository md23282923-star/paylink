import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Clock, Loader2, Plus, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatCurrency,
  formatTimeCountdown,
} from '../utils/formatters';
import { BkashIcon, NagadIcon } from '../components/BrandIcons';

export function WithdrawScreen() {
  const {
    user,
    transactions,
    withdrawalAccounts,
    onlineWallets,
    setWalletOnline,
    addWithdrawalAccount,
    lang,
    appSettings,
    navigateTab,
    openHistory,
    submitWithdraw,
    toggleAutoWithdraw,
    showToast,
  } = useApp();

  const minWithdraw = Math.max(1, Number(appSettings?.min_withdraw ?? 200));
  const unlockHours = Math.max(1, Number(appSettings?.withdraw_unlock_hours ?? 24));

  const [amountInput, setAmountInput] = useState(() =>
    user.autoWithdraw && user.autoWithdrawAmount ? String(user.autoWithdrawAmount) : ''
  );
  const selectedAmount = Number(amountInput) || 0;

  useEffect(() => {
    if (user.autoWithdraw && user.autoWithdrawAmount && !amountInput) {
      setAmountInput(String(user.autoWithdrawAmount));
    }
  }, [user.autoWithdraw, user.autoWithdrawAmount]); // eslint-disable-line react-hooks/exhaustive-deps
  const [method, setMethod] = useState('BKASH'); // 'BKASH' | 'NAGAD'
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMethod, setNewMethod] = useState('BKASH');
  const [newNumber, setNewNumber] = useState('');
  const [savingNumber, setSavingNumber] = useState(false);
  const [loadingWalletId, setLoadingWalletId] = useState(null);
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

  const onlineBkash = useMemo(
    () => bkashAccounts.find((w) => w.id === onlineWallets?.BKASH) || bkashAccounts[0] || null,
    [onlineWallets?.BKASH, bkashAccounts]
  );

  const onlineNagad = useMemo(
    () => nagadAccounts.find((w) => w.id === onlineWallets?.NAGAD) || nagadAccounts[0] || null,
    [onlineWallets?.NAGAD, nagadAccounts]
  );

  const selectedAccount = method === 'BKASH' ? onlineBkash : onlineNagad;

  const sortedAccounts = withdrawalAccounts;

  // Compute per-task unlock window vs withdrawable balance from completed buy tasks
  const { lockedBalance, unlockedBalance, nextUnlockAtMs } = useMemo(() => {
    const UNLOCK_MS = unlockHours * 60 * 60 * 1000;
    let locked = 0;
    let earliestPendingUnlock = null;

    for (const tx of transactions) {
      if (tx.type === 'buy' && tx.status === 'completed') {
        const unlockAt = new Date(tx.createdAt).getTime() + UNLOCK_MS;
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
  }, [transactions, nowMs, user.balance, unlockHours]);

  const countdown = nextUnlockAtMs
    ? Math.max(0, Math.floor((nextUnlockAtMs - nowMs) / 1000))
    : 0;

  // Auto Withdraw: once 24h completes, submit saved autoWithdrawAmount (if set) or full unlockedBalance (>= minWithdraw)
  useEffect(() => {
    const targetAmt =
      user.autoWithdrawAmount && user.autoWithdrawAmount >= minWithdraw
        ? user.autoWithdrawAmount
        : unlockedBalance;

    if (
      user.autoWithdraw &&
      countdown === 0 &&
      targetAmt >= minWithdraw &&
      unlockedBalance >= targetAmt &&
      selectedAccount?.account_number &&
      autoFiredForMsRef.current !== targetAmt
    ) {
      autoFiredForMsRef.current = targetAmt;
      submitWithdraw({
        amount: targetAmt,
        method,
        accountNumber: selectedAccount.account_number,
        autoWithdraw: false,
        isAuto: true,
      });
    }
  }, [
    user.autoWithdraw,
    user.autoWithdrawAmount,
    countdown,
    unlockedBalance,
    minWithdraw,
    selectedAccount,
    method,
    submitWithdraw,
  ]);

  const handleGoOnline = (acc) => {
    if (loadingWalletId) return;
    setLoadingWalletId(acc.id);
    setTimeout(() => {
      setWalletOnline(acc);
      setMethod(acc.method);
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
        setMethod(newMethod);
        setShowAddForm(false);
      }
    } finally {
      setSavingNumber(false);
    }
  };

  const handleManualSubmit = () => {
    const accountNumber = selectedAccount?.account_number || '';
    if (!accountNumber) {
      showToast(
        lang === 'bn'
          ? `প্রথমে একটি ${method} ওয়ালেট যোগ করুন`
          : `Please add a ${method} wallet first`,
        'error'
      );
      setNewMethod(method);
      setShowAddForm(true);
      return;
    }

    if (!Number.isFinite(selectedAmount) || selectedAmount < minWithdraw) {
      showToast(
        lang === 'bn'
          ? `সর্বনিম্ন উত্তোলন পরিমাণ ৳ ${minWithdraw}`
          : `Minimum withdraw amount is ৳ ${minWithdraw}`,
        'error'
      );
      return;
    }

    if (unlockedBalance < selectedAmount) {
      showToast(
        lang === 'bn'
          ? `উত্তোলনযোগ্য ব্যালেন্স ৳${unlockedBalance.toFixed(2)} — ${unlockHours} ঘন্টা পূর্ণ হলেই উত্তোলন হবে!`
          : `Withdrawable balance is ৳${unlockedBalance.toFixed(2)} — withdrawable after ${unlockHours} hours!`,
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

          <div className="mt-3 pt-2.5 border-t border-white/20 flex items-center justify-between gap-2 text-[11px] text-white/90 relative z-10 tabular-nums">
            <span>
              {lang === 'bn' ? 'উত্তোলন করতে পারবেন:' : 'Withdrawable:'}{' '}
              <strong className="text-white">{formatCurrency(unlockedBalance, lang)}</strong>
            </span>
            {lockedBalance > 0 && (
              <span className="text-right">
                {lang === 'bn' ? `${unlockHours} ঘন্টা পর তুলতে পারবেন:` : `After ${unlockHours}h:`}{' '}
                <strong className="text-white">{formatCurrency(lockedBalance, lang)}</strong>
              </span>
            )}
          </div>
        </div>

        {/* Manual Amount Input Only (Preset 200/500/... buttons removed) */}
        <div>
          <label className="block text-[14px] font-bold text-slate-900 mb-2">
            {lang === 'bn' ? 'উত্তোলনের পরিমাণ লিখুন' : 'Enter Withdraw Amount'}
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-4 text-base font-extrabold text-[#0D8E5A]">৳</span>
            <input
              type="number"
              min={minWithdraw}
              step="any"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              onBlur={() => {
                if (!user.autoWithdraw) return;
                const raw = amountInput.trim();
                if (!raw) {
                  toggleAutoWithdraw(true, null);
                } else if (Number(raw) >= minWithdraw) {
                  toggleAutoWithdraw(true, Number(raw));
                }
              }}
              placeholder={
                lang === 'bn'
                  ? `পরিমাণ লিখুন (সর্বনিম্ন ${minWithdraw})`
                  : `Enter amount (min ${minWithdraw})`
              }
              className="w-full bg-white pl-9 pr-4 py-3.5 rounded-2xl border border-slate-200 text-base font-bold text-slate-900 tabular-nums placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:border-[#0D8E5A] focus:ring-2 focus:ring-emerald-500/15 shadow-2xs"
            />
          </div>
        </div>

        {/* All Saved Wallets Directly Shown Here (No pencil icon, no inner page) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-bold text-slate-900">
              {lang === 'bn' ? 'উত্তোলনের মাধ্যম ও নাম্বার' : 'Method & Numbers'}
            </h2>
            <span className="text-[11px] font-semibold text-slate-500">
              {lang === 'bn'
                ? `মোট: ${withdrawalAccounts.length} টি`
                : `Total: ${withdrawalAccounts.length}`}
            </span>
          </div>

          {sortedAccounts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center space-y-1">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#0D8E5A] flex items-center justify-center mx-auto">
                <Wallet className="w-4.5 h-4.5" />
              </div>
              <p className="text-xs font-bold text-slate-700">
                {lang === 'bn' ? 'এখনো কোনো ওয়ালেট যোগ করা হয়নি' : 'No wallet added yet'}
              </p>
              <p className="text-[11px] text-slate-500">
                {lang === 'bn'
                  ? 'নিচের "+ ওয়ালেট যোগ করুন" বাটনে চাপুন'
                  : 'Tap "+ Add Wallet" below'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {sortedAccounts.map((acc) => {
                const isOnline =
                  (acc.method === 'BKASH' ? onlineBkash?.id : onlineNagad?.id) === acc.id;
                const isSelected = isOnline && method === acc.method;
                const isLoadingThis = loadingWalletId === acc.id;
                const isBkash = acc.method === 'BKASH';

                return (
                  <div
                    key={acc.id}
                    onClick={() => {
                      setWalletOnline(acc);
                      setMethod(acc.method);
                    }}
                    className={`rounded-2xl px-3 py-2.5 border flex items-center justify-between gap-2.5 transition cursor-pointer ${
                      isSelected
                        ? 'border-[#0D8E5A] bg-emerald-50/35 ring-1 ring-emerald-500/20'
                        : 'border-slate-200/80 bg-white hover:border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                          isSelected
                            ? 'bg-[#0D8E5A] border-[#0D8E5A] text-white'
                            : 'bg-white border-slate-300'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>

                      {isBkash ? (
                        <BkashIcon className="w-8 h-8 rounded-lg shrink-0" />
                      ) : (
                        <NagadIcon className="w-8 h-8 rounded-lg shrink-0" />
                      )}

                      <div className="min-w-0">
                        <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#059669]">
                          {acc.method}
                        </div>
                        <div className="text-[13px] font-extrabold text-slate-900 tabular-nums truncate">
                          {acc.account_number}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Inline Add Wallet Button & Expandable Form */}
          {!showAddForm ? (
            <button
              type="button"
              onClick={() => {
                setNewMethod(method);
                setShowAddForm(true);
              }}
              className="w-full py-2.5 rounded-xl border border-dashed border-[#0D8E5A]/60 bg-emerald-50/50 hover:bg-emerald-50 text-[#0D8E5A] text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'bn' ? 'ওয়ালেট যোগ করুন' : 'Add Wallet'}</span>
            </button>
          ) : (
            <form
              onSubmit={handleAddNumber}
              className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-3 space-y-2.5"
            >
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewMethod('BKASH')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    newMethod === 'BKASH'
                      ? 'border-[#0D8E5A] bg-white text-[#0D8E5A]'
                      : 'border-slate-200 bg-white/70 text-slate-600'
                  }`}
                >
                  <BkashIcon className="w-4 h-4 rounded-sm" />
                  <span>BKASH</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNewMethod('NAGAD')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    newMethod === 'NAGAD'
                      ? 'border-[#0D8E5A] bg-white text-[#0D8E5A]'
                      : 'border-slate-200 bg-white/70 text-slate-600'
                  }`}
                >
                  <NagadIcon className="w-4 h-4 rounded-sm" />
                  <span>NAGAD</span>
                </button>
              </div>

              <input
                type="tel"
                required
                value={newNumber}
                onChange={(e) => setNewNumber(e.target.value)}
                placeholder={lang === 'bn' ? 'নাম্বার লিখুন' : 'Enter number'}
                className="w-full bg-white px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:border-[#0D8E5A]"
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={savingNumber}
                  className="py-2 rounded-xl bg-[#0D8E5A] hover:bg-[#0B784B] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                >
                  {savingNumber
                    ? lang === 'bn'
                      ? 'সংরক্ষণ হচ্ছে...'
                      : 'Saving...'
                    : lang === 'bn'
                      ? 'যোগ করুন'
                      : 'Add Wallet'}
                </button>
              </div>
            </form>
          )}

          {/* Auto Withdraw Box */}
          <div
            onClick={() => {
              if (!user.autoWithdraw) {
                const raw = amountInput.trim();
                if (raw && (!Number.isFinite(selectedAmount) || selectedAmount < minWithdraw)) {
                  showToast(
                    lang === 'bn'
                      ? `সর্বনিম্ন উত্তোলন পরিমাণ ৳ ${minWithdraw}`
                      : `Minimum withdraw amount is ৳ ${minWithdraw}`,
                    'error'
                  );
                  return;
                }
                toggleAutoWithdraw(true, raw ? selectedAmount : null);
              } else {
                toggleAutoWithdraw(false, null);
              }
            }}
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

            <p className="text-[11px] text-[#047857] mt-2 leading-relaxed font-medium">
              {user.autoWithdraw
                ? lang === 'bn'
                  ? user.autoWithdrawAmount
                    ? `অটো পে চালু হয়েছে — ${unlockHours} ঘণ্টা পূর্ণ হলেই ৳${user.autoWithdrawAmount} অটো উত্তোলন হয়ে যাবে।`
                    : `অটো পে চালু হয়েছে — ${unlockHours} ঘণ্টা পূর্ণ হলেই সব উত্তোলনযোগ্য ব্যালেন্স (৳${minWithdraw}+) অটো উত্তোলন হয়ে যাবে।`
                  : user.autoWithdrawAmount
                    ? `Auto Pay active — ৳${user.autoWithdrawAmount} will auto-withdraw after ${unlockHours}h.`
                    : `Auto Pay active — full withdrawable balance (৳${minWithdraw}+) will auto-withdraw after ${unlockHours}h.`
                : lang === 'bn'
                  ? `অটো উইথড্র তে ক্লিক করে রাখলে ${unlockHours} ঘণ্টা পূর্ণ হওয়ার সাথে সাথে অটোমেটিক উত্তোলন হয়ে যাবে। এছাড়া চাইলে ${unlockHours} ঘণ্টা পর পর নিচের 'জমা দিন' বাটনে চেপে ম্যানুয়ালিও উত্তোলন করতে পারবেন।`
                  : `Check Auto Withdraw to automatically withdraw after ${unlockHours} hours. Or tap 'Submit' below after ${unlockHours} hours to withdraw manually.`}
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
