import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardPaste,
  Clock,
  Copy,
  Loader2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/formatters';
import { BkashIcon, NagadIcon } from '../components/BrandIcons';
import { formatMmSs, submitBdpayTrxId } from '../services/orderService';
import { supabase } from '../lib/supabase';

export function BuyCheckoutPage() {
  const {
    checkoutPkg,
    lang,
    setSubPage,
    placeBuyOrder,
    cancelLockedOrder,
    syncLockedOrderPatch,
    completePendingSubmission,
    completeBdpayDeposit,
    showToast,
    user,
  } = useApp();
  const [trxId, setTrxId] = useState(checkoutPkg?.trxId || '');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [submittingTrx, setSubmittingTrx] = useState(false);
  const autoCancelledRef = useRef(false);
  const completedRef = useRef(false);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const depositId = checkoutPkg?.depositId;

  // Listen to BD-PAY Realtime updates + 2s fallback poll on public.deposits
  useEffect(() => {
    if (!depositId) return undefined;

    const handleDepositRow = (row) => {
      if (!row) return;
      if (row.status === 'Success' && !completedRef.current) {
        completedRef.current = true;
        completeBdpayDeposit(checkoutPkg);
        return;
      }
      if (row.status === 'Failed' || row.status === 'Cancelled') {
        cancelLockedOrder(
          lang === 'bn'
            ? 'পেমেন্ট অর্ডারটি বাতিল বা মেয়াদোত্তীর্ণ হয়েছে।'
            : 'Payment order failed or expired.'
        );
        return;
      }
      syncLockedOrderPatch({
        dkwinOrderId: row.dkwin_order_id || checkoutPkg.dkwinOrderId,
        paymentNumber: row.payment_number || checkoutPkg.paymentNumber,
        agentNumber: row.payment_number || checkoutPkg.agentNumber,
        paymentInstructions: row.payment_instructions || checkoutPkg.paymentInstructions,
        depositStatus: row.status,
        trxSubmitted: Boolean(row.trx_id),
        trxId: row.trx_id || checkoutPkg.trxId,
      });
    };

    const channel = supabase
      .channel(`deposit-${depositId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'deposits',
          filter: `id=eq.${depositId}`,
        },
        (payload) => handleDepositRow(payload.new)
      )
      .subscribe();

    const pollInterval = setInterval(async () => {
      const { data } = await supabase
        .from('deposits')
        .select('*')
        .eq('id', depositId)
        .maybeSingle();
      if (data) handleDepositRow(data);
    }, 2000);

    return () => {
      clearInterval(pollInterval);
      supabase.removeChannel(channel);
    };
  }, [
    depositId,
    checkoutPkg,
    syncLockedOrderPatch,
    completeBdpayDeposit,
    cancelLockedOrder,
    lang,
  ]);

  const secondsLeft = checkoutPkg?.expiresAt
    ? Math.max(0, Math.floor((checkoutPkg.expiresAt - nowMs) / 1000))
    : 180;
  const isExpired = Boolean(checkoutPkg?.expiresAt && secondsLeft <= 0);

  // Auto-cancel when the timer expires (only if TrxID not already submitted)
  useEffect(() => {
    if (isExpired && !checkoutPkg?.trxSubmitted && !autoCancelledRef.current) {
      autoCancelledRef.current = true;
      cancelLockedOrder(
        lang === 'bn'
          ? '3 মিনিট সময় শেষ হওয়ায় অর্ডারটি অটো বাতিল হয়েছে'
          : 'Order auto-cancelled after 3 minutes'
      );
    }
  }, [isExpired, checkoutPkg?.trxSubmitted, cancelLockedOrder, lang]);

  if (!checkoutPkg) {
    return null;
  }

  const isBkash = checkoutPkg.method === 'BKASH';
  const liveNumber = checkoutPkg.paymentNumber || (!depositId ? checkoutPkg.agentNumber : null);
  const waitingForNumber = Boolean(depositId && !liveNumber);
  const waitingForVerify = Boolean(depositId && checkoutPkg.trxSubmitted);

  const copyAgentNumber = () => {
    if (!liveNumber) return;
    const cleanNum = String(liveNumber).replace(/-/g, '');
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

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (isExpired || waitingForNumber || waitingForVerify || submittingTrx) return;
    const cleanTrx = trxId.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const trxRegex = isBkash ? /^[A-Z0-9]{10}$/ : /^[A-Z0-9]{8}$/;
    if (!trxRegex.test(cleanTrx)) {
      showToast(
        isBkash
          ? lang === 'bn'
            ? 'bKash TrxID অবশ্যই 10 অক্ষরের হতে হবে (যেমন: BGD78A91K2)'
            : 'bKash TrxID must be 10 alphanumeric characters (e.g. BGD78A91K2)'
          : lang === 'bn'
            ? 'Nagad TrxID অবশ্যই 8 অক্ষরের হতে হবে (যেমন: 73V36DXK)'
            : 'Nagad TrxID must be 8 alphanumeric characters (e.g. 73V36DXK)',
        'error'
      );
      return;
    }

    if (depositId) {
      setSubmittingTrx(true);
      try {
        const updated = await submitBdpayTrxId({ depositId, trxId: cleanTrx });
        await completePendingSubmission({
          depositId,
          pkg: checkoutPkg,
          trxId: updated?.trx_id || cleanTrx,
        });
      } catch (err) {
        showToast(err?.message || 'Failed to submit TrxID', 'error');
      } finally {
        setSubmittingTrx(false);
      }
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
              <BkashIcon className="w-10 h-10 rounded-xl shrink-0" />
            ) : (
              <NagadIcon className="w-10 h-10 rounded-xl shrink-0" />
            )}
            <div className="text-[16px] font-bold text-slate-900 tabular-nums">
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
                <span className="w-4 h-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center shrink-0 bg-[#059669]">
                  {step.n}
                </span>
                <span className="text-[11px] font-semibold text-slate-700 truncate">
                  {step.t}
                </span>
              </div>
            ))}
          </div>

          {/* Send Money Number Card */}
          <div className="rounded-2xl border border-emerald-300/80 bg-[#F0FDF4] p-5 space-y-3.5 shadow-xs">
            <div className="text-xl font-black tracking-wide uppercase text-[#059669]">
              Send Money
            </div>

            {waitingForNumber ? (
              <div className="py-3 flex items-center gap-3 text-[#059669]">
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {lang === 'bn'
                      ? 'পেমেন্ট নাম্বার তৈরি হচ্ছে...'
                      : 'Generating payment number...'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {lang === 'bn'
                      ? 'অনুগ্রহ করে ৭–১৫ সেকেন্ড অপেক্ষা করুন'
                      : 'Please wait ~7–15 seconds'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <span className="text-[23px] font-extrabold text-slate-900 tracking-wide tabular-nums">
                  {liveNumber}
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
            )}

            <div className="pt-2.5 border-t border-emerald-200/80 flex items-center justify-between text-sm">
              <span className="text-slate-600 font-medium">
                {lang === 'bn' ? 'সেন্ড মানি করবেন:' : 'Send Money Amount:'}
              </span>
              <span className="text-base font-extrabold text-slate-900 tabular-nums">
                {formatCurrency(checkoutPkg.amount, lang)}
              </span>
            </div>

            {/* Timer + Cancel strictly inside Send Money card bottom (hidden after TrxID submitted) */}
            {!waitingForVerify ? (
              <div className="pt-2 border-t border-emerald-200/70 flex items-center justify-between text-xs">
                <div className="inline-flex items-center gap-1.5 font-bold text-[#059669] tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'bn'
                      ? `বাকি সময়: ${formatMmSs(secondsLeft)}`
                      : `Time left: ${formatMmSs(secondsLeft)}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => cancelLockedOrder()}
                  className="font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল করুন' : 'Cancel'}
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-emerald-200/70 flex items-center justify-between text-xs">
                <div className="inline-flex items-center gap-1.5 font-bold text-[#059669]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'bn'
                      ? 'TrxID জমা হয়েছে • যাচাই চলছে (সর্বোচ্চ ৫ মিনিট)'
                      : 'TrxID submitted • Verifying (up to 5 mins)'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* TrxID Input Section or Waiting-for-BD-PAY-Verification Card */}
          {waitingForVerify ? (
            <div className="bg-white rounded-2xl border border-emerald-200 p-4 flex items-center gap-3 shadow-xs">
              <Loader2 className="w-5 h-5 text-[#059669] animate-spin shrink-0" />
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {lang === 'bn'
                    ? 'পেমেন্ট যাচাই চলছে...'
                    : 'Verifying your payment...'}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {lang === 'bn'
                    ? `TrxID: ${checkoutPkg.trxId || trxId} • সফল হলেই ব্যালেন্স যোগ হবে`
                    : `TrxID: ${checkoutPkg.trxId || trxId} • Balance credits once verified`}
                </div>
              </div>
            </div>
          ) : (
            <div className="pt-1">
              <label className="block text-sm font-bold text-slate-900 mb-2">
                {lang === 'bn'
                  ? 'ট্রানজেকশন আইডি (TrxID)'
                  : 'Transaction ID (TrxID)'}
              </label>

              <div className="relative flex items-center">
                <input
                  type="text"
                  maxLength={isBkash ? 10 : 8}
                  value={trxId}
                  onChange={(e) =>
                    setTrxId(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                  }
                  disabled={waitingForNumber}
                  placeholder={
                    isBkash
                      ? lang === 'bn'
                        ? 'যেমন: BGD78A91K2 (10 অক্ষর)'
                        : 'e.g. BGD78A91K2 (10 chars)'
                      : lang === 'bn'
                        ? 'যেমন: 73V36DXK (8 অক্ষর)'
                        : 'e.g. 73V36DXK (8 chars)'
                  }
                  className="w-full bg-white pl-4 pr-20 py-3.5 rounded-2xl border border-slate-200 text-sm text-slate-900 uppercase placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:border-slate-400 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={handlePasteTrxId}
                  disabled={waitingForNumber}
                  className="absolute right-2 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'পেস্ট' : 'Paste'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Full-Width Confirm Button */}
        <button
          type="submit"
          disabled={waitingForNumber || waitingForVerify || submittingTrx}
          className="w-full py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] disabled:opacity-60 text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-colors cursor-pointer mt-8"
        >
          {submittingTrx || waitingForVerify ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <CheckCircle2 className="w-4 h-4" />
          )}
          <span>
            {waitingForVerify
              ? lang === 'bn'
                ? 'যাচাই চলছে...'
                : 'Verifying...'
              : submittingTrx
                ? lang === 'bn'
                  ? 'জমা হচ্ছে...'
                  : 'Submitting...'
                : lang === 'bn'
                  ? 'অর্ডার কনফার্ম করুন'
                  : 'Confirm Order'}
          </span>
        </button>
      </form>
    </div>
  );
}
