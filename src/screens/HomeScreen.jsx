import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  Megaphone,
  PlaySquare,
  RefreshCw,
  ShoppingCart,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatBanglaDate, formatCurrency, formatNumber } from '../utils/formatters';
import { TopHeader } from '../components/TopHeader';

export function HomeScreen() {
  const {
    user,
    transactions,
    lang,
    appSettings,
    hideBalance,
    toggleHideBalance,
    navigateTab,
    setSubPage,
    refreshData,
  } = useApp();

  const [activeSlide, setActiveSlide] = useState(0);
  const touchStartXRef = useRef(null);
  const swipedRef = useRef(false);

  const banners = [
    {
      src: appSettings?.banner_url || './home-banner.jpg',
      alt: lang === 'bn' ? 'অর্ডার নিন ইনকাম করুন — PayLink' : 'Order & Earn — PayLink',
      targetTab: 'buy',
    },
    {
      src: './home-banner-2.jpg',
      alt:
        lang === 'bn'
          ? 'বন্ধুদের আমন্ত্রণ জানান, আনলিমিটেড বোনাস এবং কমিশন পান — PayLink'
          : 'Invite Friends & Earn Unlimited Bonus — PayLink',
      targetTab: 'gift',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const toDhakaDateKey = (value) => {
    try {
      return new Date(value).toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
    } catch {
      return '';
    }
  };
  const todayStr = toDhakaDateKey(Date.now());
  const todayWithdraws = transactions.filter(
    (t) =>
      t.type === 'withdraw' &&
      t.status !== 'rejected' &&
      toDhakaDateKey(t.createdAt) === todayStr
  );
  const todayBuys = transactions.filter(
    (t) =>
      t.type === 'buy' &&
      t.status === 'completed' &&
      toDhakaDateKey(t.createdAt) === todayStr
  );

  const withdrawTotal = todayWithdraws.reduce((sum, t) => sum + t.amount, 0);
  const buyTotal = todayBuys.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="pb-28">
      <TopHeader />

      <div className="px-4 pt-3.5 space-y-4">
        {/* Promotional Banner Carousel (2 Slides + Swipe) */}
        <div
          className="relative w-full rounded-2xl border border-emerald-200/70 overflow-hidden shadow-xs bg-white touch-pan-y"
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
            swipedRef.current = false;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
            const diff = touchStartXRef.current - endX;
            touchStartXRef.current = null;
            if (Math.abs(diff) > 40) {
              swipedRef.current = true;
              if (diff > 0) {
                setActiveSlide((prev) => (prev + 1) % banners.length);
              } else {
                setActiveSlide((prev) => (prev - 1 + banners.length) % banners.length);
              }
            }
          }}
        >
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${activeSlide * 100}%)` }}
          >
            {banners.map((banner, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (swipedRef.current) {
                    swipedRef.current = false;
                    return;
                  }
                  navigateTab(banner.targetTab);
                }}
                className="w-full shrink-0 block cursor-pointer text-left select-none"
              >
                <img
                  src={banner.src}
                  alt={banner.alt}
                  draggable={false}
                  className="w-full h-auto block object-cover"
                />
              </button>
            ))}
          </div>

          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {banners.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Banner ${idx + 1}`}
                onClick={() => setActiveSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeSlide === idx
                    ? 'w-5 bg-[#059669]'
                    : 'w-1.5 bg-slate-900/25'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Compact Notice / Announcement Bar */}
        {appSettings?.notice_enabled !== false && (
          <div className="bg-white rounded-xl border border-emerald-200/70 px-3 py-2 flex items-center gap-2 shadow-2xs">
            <span className="w-6 h-6 rounded-lg bg-emerald-50 text-[#0D8E5A] flex items-center justify-center shrink-0">
              <Megaphone className="w-3.5 h-3.5" />
            </span>
            <p className="text-xs text-slate-600 font-medium truncate">
              {lang === 'bn'
                ? appSettings?.notice_text_bn || 'সর্বনিম্ন উত্তোলন ৳ 200 • 24 ঘন্টা অটো সার্ভিস চালু আছে'
                : appSettings?.notice_text_en || 'Min withdraw ৳ 200 • 24/7 automated service active'}
            </p>
          </div>
        )}

        {/* Today's Income Emerald Card */}
        <div className="paylink-hero-gradient rounded-[22px] p-5 text-white">
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2 text-white/95 font-medium text-sm">
              <div className="w-7 h-7 rounded-lg bg-white/18 border border-white/20 flex items-center justify-center backdrop-blur-xs">
                <Wallet className="w-3.5 h-3.5 text-white" />
              </div>
              <span>{lang === 'bn' ? 'আজকের আয়' : "Today's Income"}</span>
              <button
                type="button"
                onClick={toggleHideBalance}
                aria-label={hideBalance ? 'Show balance' : 'Hide balance'}
                className="p-1 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
              >
                {hideBalance ? (
                  <EyeOff className="w-3.5 h-3.5 text-white/90" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-white/90" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-1 bg-white/18 border border-white/25 rounded-full px-3 py-1 text-[11px] font-medium backdrop-blur-xs">
              <Clock className="w-3 h-3" />
              <span>{lang === 'bn' ? 'রাত 12টায় রিসেট' : 'Resets at 12 AM'}</span>
            </div>
          </div>

          <div className="mt-3.5 mb-2 relative z-10">
            <div className="text-[34px] font-extrabold tracking-tight leading-none tabular-nums drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)]">
              {hideBalance ? '৳ ••••' : formatCurrency(user.todayIncome, lang)}
            </div>
          </div>

          <p className="text-xs text-white/85 relative z-10">
            {lang === 'bn'
              ? `আজকের মোট আয় (${formatBanglaDate(new Date(), 'bn')})`
              : `Total income today (${formatBanglaDate(new Date(), 'en')})`}
          </p>
        </div>

        {/* Today's Transactions Section */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[15px] font-bold text-slate-900">
              {lang === 'bn' ? 'আজকের লেনদেন' : "Today's Transactions"}
            </h2>
            <button
              type="button"
              onClick={refreshData}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full border border-emerald-200 bg-white text-[#0D8E5A] text-xs font-semibold hover:bg-emerald-50 active:scale-95 transition cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>{lang === 'bn' ? 'রিফ্রেশ' : 'Refresh'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Withdraw Card */}
            <div
              onClick={() => navigateTab('withdraw')}
              className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs cursor-pointer hover:border-emerald-200 transition"
            >
              <div className="flex items-center gap-2 mb-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-[#0D8E5A]">
                  <ArrowLeftRight className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {lang === 'bn' ? 'উত্তোলন' : 'Withdraw'}
                </span>
              </div>
              <div className="text-[20px] font-bold text-slate-900 leading-tight">
                {formatCurrency(withdrawTotal, lang)}
              </div>
              <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-medium text-slate-600">
                <span>
                  {lang === 'bn'
                    ? `${formatNumber(todayWithdraws.length, 'bn')} টি রিকোয়েস্ট`
                    : `${todayWithdraws.length} requests`}
                </span>
              </div>
            </div>

            {/* Buy Card */}
            <div
              onClick={() => navigateTab('buy')}
              className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs cursor-pointer hover:border-emerald-200 transition"
            >
              <div className="flex items-center gap-2 mb-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-[#0D8E5A]">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {lang === 'bn' ? 'ক্রয়' : 'Buy'}
                </span>
              </div>
              <div className="text-[20px] font-bold text-slate-900 leading-tight">
                {formatCurrency(buyTotal, lang)}
              </div>
              <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-medium text-slate-600">
                <span>
                  {lang === 'bn'
                    ? `${formatNumber(todayBuys.length, 'bn')} টি অর্ডার`
                    : `${todayBuys.length} orders`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Access Grid */}
        <div>
          <h2 className="text-[15px] font-bold text-slate-900 mb-2.5">
            {lang === 'bn' ? 'দ্রুত অ্যাক্সেস' : 'Quick Access'}
          </h2>
          <div className="grid grid-cols-4 gap-2.5">
            {[
              {
                label: lang === 'bn' ? 'কিনুন' : 'Buy',
                icon: ShoppingCart,
                onClick: () => navigateTab('buy'),
              },
              {
                label: lang === 'bn' ? 'উত্তোলন' : 'Withdraw',
                icon: ArrowLeftRight,
                onClick: () => navigateTab('withdraw'),
              },
              {
                label: lang === 'bn' ? 'টিউটোরিয়াল' : 'Tutorial',
                icon: PlaySquare,
                onClick: () => setSubPage('tutorial'),
              },
              {
                label: lang === 'bn' ? 'সাপোর্ট' : 'Support',
                icon: Headphones,
                onClick: () => setSubPage('support'),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="bg-white rounded-2xl border border-slate-200/80 py-3.5 px-1.5 flex flex-col items-center justify-center gap-2 shadow-xs hover:border-emerald-300 hover:bg-emerald-50/30 active:scale-95 transition cursor-pointer"
                >
                  <Icon className="w-6 h-6 text-[#0D8E5A] stroke-[1.8]" />
                  <span className="text-xs font-medium text-slate-700 leading-none">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
