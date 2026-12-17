import React, { useState } from 'react';
import { Clock, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BUY_PACKAGES } from '../data/mockData';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { TopHeader } from '../components/TopHeader';
import { BkashIcon, NagadIcon } from '../components/BrandIcons';

const TAG_STYLES = {
  জনপ্রিয়: 'bg-emerald-50 text-[#0D8E5A] border-emerald-200',
  'দ্রুত ডেলিভারি': 'bg-sky-50 text-sky-700 border-sky-200',
  ভেরিফায়েড: 'bg-teal-50 text-teal-700 border-teal-200',
  'উচ্চ বোনাস': 'bg-amber-50 text-amber-700 border-amber-200',
  'সেরা অফার': 'bg-purple-50 text-purple-700 border-purple-200',
  ভিআইপি: 'bg-rose-50 text-rose-700 border-rose-200',
};

const AMOUNT_RANGES = [
  { key: 'ALL', label: 'সকল', enLabel: 'All', min: 0, max: Infinity },
  { key: '100-199', label: '100 - 199', enLabel: '100 - 199', min: 100, max: 199 },
  { key: '200-500', label: '200 - 500', enLabel: '200 - 500', min: 200, max: 500 },
  { key: '500-1K', label: '500 - 1K', enLabel: '500 - 1K', min: 500, max: 1000 },
  { key: '1K-2K', label: '1K - 2K', enLabel: '1K - 2K', min: 1000, max: 2000 },
  { key: '2K-5K', label: '2K - 5K', enLabel: '2K - 5K', min: 2000, max: 5000 },
  { key: '5K-10K', label: '5K - 10K', enLabel: '5K - 10K', min: 5000, max: 10000 },
  { key: '10K-20K', label: '10K - 20K', enLabel: '10K - 20K', min: 10000, max: 20000 },
];

export function BuyScreen() {
  const { lang, openHistory, openCheckout } = useApp();
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'BKASH' | 'NAGAD'
  const [amountRange, setAmountRange] = useState('ALL');

  const activeRangeObj = AMOUNT_RANGES.find((r) => r.key === amountRange) || AMOUNT_RANGES[0];

  const filteredPackages = BUY_PACKAGES.filter((pkg) => {
    const matchMethod = filter === 'ALL' ? true : pkg.method === filter;
    const matchAmount = pkg.amount >= activeRangeObj.min && pkg.amount <= activeRangeObj.max;
    return matchMethod && matchAmount;
  });

  return (
    <div className="pb-28">
      <TopHeader />

      <div className="px-4 pt-3.5 space-y-3.5">
        {/* Top Banner Card matching Image 3 */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-3 shadow-xs">
          <div>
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

          <button
            type="button"
            onClick={() => setFilter('BKASH')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              filter === 'BKASH'
                ? 'bg-[#E2136E] text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-pink-200'
            }`}
          >
            <BkashIcon className="w-4 h-4 rounded-sm" />
            <span>BKASH</span>
          </button>

          <button
            type="button"
            onClick={() => setFilter('NAGAD')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              filter === 'NAGAD'
                ? 'bg-[#F15A24] text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-orange-200'
            }`}
          >
            <NagadIcon className="w-4 h-4 rounded-sm" />
            <span>NAGAD</span>
          </button>
        </div>

        {/* Amount Range Filter Sections */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {AMOUNT_RANGES.map((range) => {
            const active = amountRange === range.key;
            return (
              <button
                key={range.key}
                type="button"
                onClick={() => setAmountRange(range.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
                }`}
              >
                {lang === 'bn' ? range.label : range.enLabel}
              </button>
            );
          })}
        </div>

        {/* Package List matching Image 3 */}
        <div className="space-y-3">
          {filteredPackages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs hover:border-emerald-200 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  {pkg.method === 'BKASH' ? <BkashIcon /> : <NagadIcon />}
                  <div>
                    <div className="text-[19px] font-bold text-slate-900 leading-tight">
                      {formatCurrency(pkg.amount, lang)}
                    </div>
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                      {pkg.method}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                    TAG_STYLES[pkg.tag] ||
                    'bg-emerald-50 text-[#0D8E5A] border-emerald-100'
                  }`}
                >
                  {pkg.tag}
                </span>
              </div>

              <div className="bg-[#F6F8F7] rounded-xl border border-slate-100 px-3 py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-4">
                  <div>
                    <div className="text-sm font-bold text-[#0D8E5A]">
                      + {formatCurrency(pkg.bonusAmount, lang)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {lang === 'bn' ? 'বোনাস/লাভ' : 'Bonus/Profit'}
                    </div>
                  </div>
                  <div className="h-7 w-px bg-slate-200" />
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {formatPercent(pkg.bonusRate, lang)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {lang === 'bn' ? 'বোনাস হার' : 'Bonus Rate'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openCheckout(pkg)}
                  className="bg-[#0D8E5A] hover:bg-[#0B784B] text-white text-xs font-semibold px-3.5 py-2 rounded-full shadow-xs transition-colors cursor-pointer shrink-0"
                >
                  {lang === 'bn' ? 'ক্রয় অর্ডার নিন' : 'Place Order'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
