import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Layers, Lock, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { TopHeader } from '../components/TopHeader';
import { BkashIcon, NagadIcon } from '../components/BrandIcons';
import {
  TASK_AMOUNT_RANGES,
  formatMmSs,
  generateDynamicBatch,
  normalizeRotationConfig,
} from '../services/orderService';

const PULL_THRESHOLD = 34;
const MAX_PULL = 72;

export function BuyScreen() {
  const {
    lang,
    openHistory,
    openCheckout,
    rotationConfig,
    lockedOrder,
    resumeLockedOrder,
    cancelLockedOrder,
  } = useApp();
  const normRot = normalizeRotationConfig(rotationConfig);
  const bkashEnabled = normRot.bkash_enabled;
  const nagadEnabled = normRot.nagad_enabled;
  const overallMin = Math.min(
    nagadEnabled ? normRot.nagad_min_amount : Infinity,
    bkashEnabled ? normRot.bkash_min_amount : Infinity
  );
  const overallMax = Math.max(
    nagadEnabled ? normRot.nagad_max_amount : 0,
    bkashEnabled ? normRot.bkash_max_amount : 0
  );
  const visibleAmountRanges = TASK_AMOUNT_RANGES.filter(
    (r) => r.key === 'ALL' || (Math.max(r.min, overallMin) <= Math.min(r.max, overallMax))
  );

  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'BKASH' | 'NAGAD'

  useEffect(() => {
    if (filter === 'BKASH' && !bkashEnabled) setFilter('ALL');
    if (filter === 'NAGAD' && !nagadEnabled) setFilter('ALL');
  }, [filter, bkashEnabled, nagadEnabled]);

  useEffect(() => {
    setTasksState(generateDynamicBatch(Date.now(), rotationConfig));
  }, [
    bkashEnabled,
    nagadEnabled,
    normRot.manual_commission_rate,
    normRot.nagad_min_amount,
    normRot.nagad_max_amount,
    normRot.bkash_min_amount,
    normRot.bkash_max_amount,
  ]); // eslint-disable-line react-hooks/exhaustive-deps
  const [amountRange, setAmountRange] = useState('ALL');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [refreshCount, setRefreshCount] = useState(0);
  const [tasksState, setTasksState] = useState(() => generateDynamicBatch(Date.now(), rotationConfig));
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const touchStartYRef = useRef(null);
  const lastRefreshAtRef = useRef(0);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const churnTasks = (prevBatch, nextBatch) => {
    if (nextBatch.isSoldOut) return nextBatch;
    const prevTasks = Array.isArray(prevBatch?.tasks) ? prevBatch.tasks : [];
    const nextTasks = Array.isArray(nextBatch?.tasks) ? nextBatch.tasks : [];
    const lockedAmt =
      lockedOrder && lockedOrder.expiresAt > Date.now() ? Number(lockedOrder.amount) : null;

    const filterOutLocked = (list) =>
      lockedAmt === null ? list : list.filter((t) => Number(t.amount) !== lockedAmt);

    const cleanPrev = filterOutLocked(prevTasks);
    const cleanNext = filterOutLocked(nextTasks);
    if (cleanPrev.length === 0) {
      return { ...nextBatch, tasks: cleanNext };
    }

    // Randomly keep only 10% - 20% of previous tasks
    const keepRatio = 0.1 + Math.random() * 0.1;
    const keepCount = Math.max(0, Math.round(cleanPrev.length * keepRatio));
    const shuffledPrev = [...cleanPrev].sort(() => Math.random() - 0.5);
    const kept = shuffledPrev.slice(0, keepCount);

    // Vary total task count naturally on every refresh (between 3 and 12 tasks)
    const targetCount = 3 + Math.floor(Math.random() * 10);
    const needCount = Math.max(0, targetCount - kept.length);

    const seenKeys = new Set(kept.map((t) => `${t.method}-${t.amount}`));
    const candidates = [...cleanNext]
      .filter((t) => !seenKeys.has(`${t.method}-${t.amount}`))
      .sort(() => Math.random() - 0.5);

    const incoming = candidates.slice(0, needCount);
    const merged = [...kept, ...incoming].sort((a, b) => a.amount - b.amount);
    return {
      ...nextBatch,
      tasks: merged.length > 0 ? merged : cleanNext.slice(0, 3),
    };
  };

  const triggerManualRefresh = () => {
    const now = Date.now();
    if (isRefreshing || now - lastRefreshAtRef.current < 500) return;
    lastRefreshAtRef.current = now;
    setIsRefreshing(true);
    setTimeout(() => {
      const nextStep = refreshCount + 1;
      setRefreshCount(nextStep);
      const fresh = generateDynamicBatch(now + nextStep * 61000, rotationConfig);
      setTasksState((prev) => churnTasks(prev, fresh));
      setNowMs(Date.now());
      setIsRefreshing(false);
    }, 320);
  };

  const handleTouchStart = (e) => {
    if (window.scrollY > 4 || isRefreshing) {
      touchStartYRef.current = null;
      return;
    }
    touchStartYRef.current = e.touches?.[0]?.clientY ?? null;
  };

  const handleTouchMove = (e) => {
    if (touchStartYRef.current === null || isRefreshing) return;
    const currentY = e.touches?.[0]?.clientY ?? touchStartYRef.current;
    const delta = currentY - touchStartYRef.current;
    if (delta > 0 && window.scrollY <= 4) {
      // Light, responsive pull curve
      setPullDistance(Math.min(MAX_PULL, delta * 0.85));
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = () => {
    if (touchStartYRef.current === null) return;
    touchStartYRef.current = null;
    if (pullDistance >= PULL_THRESHOLD) {
      triggerManualRefresh();
    }
    setPullDistance(0);
  };

  const slotIndex = Math.floor(nowMs / ((rotationConfig?.refresh_seconds || 60) * 1000));
  const inSoldOutWindow =
    Math.floor(nowMs / 1000) % 60 < (rotationConfig?.empty_duration_seconds || 12);

  useEffect(() => {
    const fresh = generateDynamicBatch(nowMs, rotationConfig);
    setTasksState((prev) => churnTasks(prev, fresh));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotIndex, rotationConfig, inSoldOutWindow]);

  const batch = tasksState;

  const lockSecondsLeft = lockedOrder?.expiresAt
    ? Math.max(0, Math.floor((lockedOrder.expiresAt - nowMs) / 1000))
    : 0;

  const activeRangeObj =
    TASK_AMOUNT_RANGES.find((r) => r.key === amountRange) || TASK_AMOUNT_RANGES[0];

  const filteredPackages = batch.tasks.filter((pkg) => {
    const matchMethod = filter === 'ALL' ? true : pkg.method === filter;
    const matchAmount =
      amountRange === 'ALL'
        ? true
        : pkg.amount >= activeRangeObj.min && pkg.amount <= activeRangeObj.max;
    return matchMethod && matchAmount;
  });

  const indicatorHeight = isRefreshing ? 46 : pullDistance > 6 ? pullDistance * 0.72 : 0;

  return (
    <div
      className="pb-28 min-h-screen"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <TopHeader />

      {/* Pull-to-refresh Indicator */}
      <div
        className="overflow-hidden flex items-center justify-center transition-all duration-200"
        style={{ height: `${indicatorHeight}px` }}
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200/80 shadow-xs text-[11px] font-bold text-[#059669]">
          <RefreshCw
            className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
            style={
              !isRefreshing && pullDistance > 0
                ? { transform: `rotate(${Math.min(360, pullDistance * 4)}deg)` }
                : undefined
            }
          />
          <span>
            {isRefreshing
              ? lang === 'bn'
                ? 'আপডেট হচ্ছে...'
                : 'Refreshing...'
              : pullDistance >= PULL_THRESHOLD
                ? lang === 'bn'
                  ? 'ছেড়ে দিন রিফ্রেশ করতে'
                  : 'Release to refresh'
                : lang === 'bn'
                  ? 'নিচে টেনে রিফ্রেশ করুন'
                  : 'Pull to refresh'}
          </span>
        </div>
      </div>

      <div className="px-4 pt-3.5 space-y-3.5">
        {/* Top Banner Card (No countdown timer shown) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-3 shadow-xs">
          <div className="min-w-0">
            <h1 className="text-[17px] font-bold text-slate-900">
              {lang === 'bn' ? 'প্ল্যাটফর্ম ব্যালেন্স কিনুন' : 'Buy Platform Balance'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              {lang === 'bn'
                ? 'পরিমাণ ও ক্যাটাগরি সিলেক্ট করে নিরাপদ অর্ডার দিন'
                : 'Select amount and category to place a safe order'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openHistory('buy')}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 text-[#0D8E5A] text-xs font-semibold hover:bg-emerald-100 transition-colors cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'ক্রয় রেকর্ড' : 'Buy Record'}</span>
          </button>
        </div>

        {/* Locked Active Order Resume Banner */}
        {lockedOrder && lockSecondsLeft > 0 && (
          <div className="w-full bg-emerald-50 border border-emerald-300/80 rounded-2xl px-3.5 py-3 shadow-xs space-y-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#059669] text-white flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-emerald-900 truncate">
                  {lang === 'bn'
                    ? `চলমান অর্ডার: ${lockedOrder.method} • ${formatCurrency(lockedOrder.amount, lang)}`
                    : `Locked Order: ${lockedOrder.method} • ${formatCurrency(lockedOrder.amount, lang)}`}
                </div>
                <div className="text-[11px] font-semibold text-emerald-700 tabular-nums">
                  {lang === 'bn'
                    ? `বাকি সময়: ${formatMmSs(lockSecondsLeft)} • নতুন অর্ডার নিতে এটি শেষ বা বাতিল করুন`
                    : `Time left: ${formatMmSs(lockSecondsLeft)} • Complete or cancel before new order`}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={resumeLockedOrder}
                className="py-2 rounded-xl bg-[#059669] text-white text-xs font-bold cursor-pointer"
              >
                {lang === 'bn' ? 'অর্ডারে ফিরে যান' : 'Resume Order'}
              </button>
              <button
                type="button"
                onClick={() => cancelLockedOrder()}
                className="py-2 rounded-xl bg-white border border-rose-200 text-rose-600 text-xs font-bold cursor-pointer"
              >
                {lang === 'bn' ? 'বাতিল করুন' : 'Cancel'}
              </button>
            </div>
          </div>
        )}

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <button
            type="button"
            onClick={() => setFilter('ALL')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              filter === 'ALL'
                ? 'bg-[#0D8E5A] text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'সকল' : 'All'}</span>
          </button>

          {bkashEnabled && (
            <button
              type="button"
              onClick={() => setFilter('BKASH')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                filter === 'BKASH'
                  ? 'bg-[#0D8E5A] text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-200'
              }`}
            >
              <BkashIcon className="w-4 h-4 rounded-sm" />
              <span>BKASH</span>
            </button>
          )}

          {nagadEnabled && (
            <button
              type="button"
              onClick={() => setFilter('NAGAD')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                filter === 'NAGAD'
                  ? 'bg-[#0D8E5A] text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-200'
              }`}
            >
              <NagadIcon className="w-4 h-4 rounded-sm" />
              <span>NAGAD</span>
            </button>
          )}
        </div>

        {/* Amount Range Filter Sections (No task count badges shown) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {visibleAmountRanges.map((range) => {
            const active = amountRange === range.key;
            return (
              <button
                key={range.key}
                type="button"
                onClick={() => setAmountRange(range.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#0D8E5A] text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
                }`}
              >
                {lang === 'bn' ? range.label : range.enLabel}
              </button>
            );
          })}
        </div>

        {/* Dynamic Task List OR Clean Empty State (No countdown timer) */}
        {batch.isSoldOut ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center shadow-xs space-y-2.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <RefreshCw className="w-6 h-6 animate-spin" />
            </div>
            <h3 className="text-sm font-extrabold text-slate-900">
              {lang === 'bn'
                ? 'এই মুহূর্তে নতুন অর্ডার আসছে...'
                : 'New orders are loading...'}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {lang === 'bn'
                ? 'চাহিদা বেশি থাকায় বর্তমান ব্যাচ শেষ হয়েছে। একটু পর নিচে টেনে রিফ্রেশ করুন।'
                : 'Current batch is full. Pull down to refresh shortly.'}
            </p>
            <button
              type="button"
              onClick={triggerManualRefresh}
              className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 text-[#059669] text-xs font-bold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{lang === 'bn' ? 'রিফ্রেশ করুন' : 'Refresh'}</span>
            </button>
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-7 text-center shadow-xs space-y-2">
            <p className="text-sm font-bold text-slate-800">
              {lang === 'bn'
                ? 'এই মুহূর্তে এখানে কোনো অর্ডার নেই'
                : 'No orders available right now'}
            </p>
            <p className="text-xs text-slate-500">
              {lang === 'bn'
                ? 'নিচে টেনে রিফ্রেশ করুন অথবা অন্য রেঞ্জ দেখুন'
                : 'Pull down to refresh or try another range'}
            </p>
            <button
              type="button"
              onClick={triggerManualRefresh}
              className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 text-[#059669] text-xs font-bold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{lang === 'bn' ? 'রিফ্রেশ করুন' : 'Refresh'}</span>
            </button>
          </div>
        ) : (
          <div key={batch.slot} className="space-y-3 paylink-page-enter">
            {filteredPackages.map((pkg) => {
              const isLockedThis = Boolean(
                lockedOrder && lockSecondsLeft > 0 && lockedOrder.id === pkg.id
              );
              const isBlockedByOther = Boolean(
                lockedOrder && lockSecondsLeft > 0 && lockedOrder.id !== pkg.id
              );
              return (
              <div
                key={pkg.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs hover:border-emerald-200 transition-colors"
              >
                <div className="flex items-center mb-3">
                  <div className="flex items-center gap-3">
                    {pkg.method === 'BKASH' ? <BkashIcon /> : <NagadIcon />}
                    <div>
                      <div className="text-[19px] font-bold text-slate-900 leading-tight tabular-nums">
                        {formatCurrency(pkg.amount, lang)}
                      </div>
                      <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                        {pkg.method}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-[#F6F8F7] rounded-xl border border-slate-100 px-3 py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-4">
                    <div>
                      <div className="text-sm font-bold text-[#0D8E5A] tabular-nums">
                        + {formatCurrency(pkg.bonusAmount, lang)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {lang === 'bn' ? 'কমিশন/লাভ' : 'Commission/Profit'}
                      </div>
                    </div>
                    <div className="h-7 w-px bg-slate-200" />
                    <div>
                      <div className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatPercent(pkg.bonusRate, lang)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {lang === 'bn' ? 'কমিশন/%' : 'Commission/%'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openCheckout(pkg)}
                    className={`text-xs font-semibold px-4 py-2 rounded-full shadow-xs transition-colors cursor-pointer shrink-0 ${
                      isLockedThis
                        ? 'bg-emerald-700 text-white'
                        : isBlockedByOther
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-[#0D8E5A] hover:bg-[#0B784B] text-white'
                    }`}
                  >
                    {isLockedThis
                      ? lang === 'bn'
                        ? 'চলমান অর্ডার'
                        : 'Active'
                      : lang === 'bn'
                        ? 'অর্ডার নিন'
                        : 'Place Order'}
                  </button>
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
