import React from 'react';
import { useApp } from '../context/AppContext';

function ThreeDTabIcon({ tab, active }) {
  const gradMain = active ? `url(#${tab}-emerald-main)` : `url(#${tab}-slate-main)`;
  const gradDark = active ? `url(#${tab}-emerald-dark)` : `url(#${tab}-slate-dark)`;
  const gradLight = active ? `url(#${tab}-emerald-light)` : `url(#${tab}-slate-light)`;
  const shadowClass = active
    ? 'drop-shadow-[0_3px_6px_rgba(5,150,105,0.35)]'
    : 'drop-shadow-[0_2px_3px_rgba(15,23,42,0.16)]';

  const defs = (
    <defs>
      <linearGradient id={`${tab}-emerald-main`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#34D399" />
        <stop offset="55%" stopColor="#059669" />
        <stop offset="100%" stopColor="#047857" />
      </linearGradient>
      <linearGradient id={`${tab}-emerald-dark`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#059669" />
        <stop offset="100%" stopColor="#065F46" />
      </linearGradient>
      <linearGradient id={`${tab}-emerald-light`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#A7F3D0" />
        <stop offset="100%" stopColor="#10B981" />
      </linearGradient>

      <linearGradient id={`${tab}-slate-main`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#CBD5E1" />
        <stop offset="55%" stopColor="#64748B" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id={`${tab}-slate-dark`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#64748B" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
      <linearGradient id={`${tab}-slate-light`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F1F5F9" />
        <stop offset="100%" stopColor="#94A3B8" />
      </linearGradient>
    </defs>
  );

  switch (tab) {
    case 'home':
      return (
        <svg viewBox="0 0 24 24" className={`w-[23px] h-[23px] ${shadowClass}`}>
          {defs}
          {/* 3D House body */}
          <path d="M4 11.2L12 5l8 6.2V20a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20v-8.8Z" fill={gradMain} />
          {/* 3D Right side depth */}
          <path d="M12 5l8 6.2V20a1.5 1.5 0 0 1-1.5 1.5H12V5Z" fill={gradDark} opacity="0.42" />
          {/* 3D Roof */}
          <path
            d="M2.6 11.4a1 1 0 0 1 .15-1.4l8.6-7a1 1 0 0 1 1.3 0l8.6 7a1 1 0 1 1-1.26 1.55L12 5.05 4 11.55a1 1 0 0 1-1.4-.15Z"
            fill={gradLight}
          />
          {/* 3D Door */}
          <rect x="9.7" y="13.5" width="4.6" height="8" rx="1.2" fill="#FFFFFF" fillOpacity="0.9" />
        </svg>
      );
    case 'buy':
      return (
        <svg viewBox="0 0 24 24" className={`w-[23px] h-[23px] ${shadowClass}`}>
          {defs}
          {/* Handle */}
          <path
            d="M2.5 4.2h2.3a1 1 0 0 1 .97.76L6.3 7"
            stroke={gradDark}
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
          {/* 3D Basket body */}
          <path
            d="M5.6 7h14.6a1 1 0 0 1 .96 1.28l-1.9 6.6a1.5 1.5 0 0 1-1.44 1.12H8.1a1.5 1.5 0 0 1-1.45-1.14L5.6 7Z"
            fill={gradMain}
          />
          {/* Glossy top highlight */}
          <path
            d="M6.4 8.2h12.8l-.45 1.8H6.85L6.4 8.2Z"
            fill={gradLight}
            opacity="0.7"
          />
          {/* 3D Wheels */}
          <circle cx="9.2" cy="19.3" r="1.9" fill={gradDark} />
          <circle cx="8.8" cy="18.9" r="0.65" fill="#FFFFFF" fillOpacity="0.75" />
          <circle cx="17.2" cy="19.3" r="1.9" fill={gradDark} />
          <circle cx="16.8" cy="18.9" r="0.65" fill="#FFFFFF" fillOpacity="0.75" />
        </svg>
      );
    case 'withdraw':
      return (
        <svg viewBox="0 0 24 24" className={`w-[23px] h-[23px] ${shadowClass}`}>
          {defs}
          {/* Back note peeking out */}
          <rect x="4.5" y="4.2" width="13.5" height="5" rx="1.4" fill={gradLight} />
          {/* 3D Wallet body */}
          <rect x="2.5" y="6.8" width="18" height="13.2" rx="3" fill={gradMain} />
          {/* Bottom shading */}
          <path d="M2.5 15.5h18v1.5a3 3 0 0 1-3 3h-12a3 3 0 0 1-3-3v-1.5Z" fill={gradDark} opacity="0.35" />
          {/* 3D Clasp */}
          <rect x="14.5" y="10.8" width="7" height="5.2" rx="1.8" fill={gradDark} />
          <circle cx="17.4" cy="13.4" r="1.15" fill="#FFFFFF" fillOpacity="0.95" />
        </svg>
      );
    case 'profile':
    default:
      return (
        <svg viewBox="0 0 24 24" className={`w-[23px] h-[23px] ${shadowClass}`}>
          {defs}
          {/* 3D Head sphere */}
          <circle cx="12" cy="8" r="4.3" fill={gradMain} />
          <circle cx="10.7" cy="6.7" r="1.35" fill={gradLight} opacity="0.85" />
          {/* 3D Shoulders */}
          <path
            d="M4.2 19.6c0-3.5 3.5-5.8 7.8-5.8s7.8 2.3 7.8 5.8c0 .8-.65 1.4-1.45 1.4H5.65c-.8 0-1.45-.6-1.45-1.4Z"
            fill={gradMain}
          />
          <path
            d="M12 13.8c4.3 0 7.8 2.3 7.8 5.8 0 .8-.65 1.4-1.45 1.4H12v-7.2Z"
            fill={gradDark}
            opacity="0.35"
          />
        </svg>
      );
  }
}

export function BottomNav() {
  const { activeTab, navigateTab, lang } = useApp();

  const labels = {
    home: lang === 'bn' ? 'হোম' : 'Home',
    buy: lang === 'bn' ? 'কিনুন' : 'Buy',
    gift: lang === 'bn' ? 'গিফট' : 'Gift',
    withdraw: lang === 'bn' ? 'উত্তোলন' : 'Withdraw',
    profile: lang === 'bn' ? 'আমার' : 'Mine',
  };

  const NavItem = ({ tab, label }) => {
    const isActive = activeTab === tab;
    return (
      <button
        type="button"
        onClick={() => navigateTab(tab)}
        className="relative flex flex-col items-center justify-center h-full pt-1.5 pb-1.5 gap-1 cursor-pointer select-none"
      >
        {isActive && (
          <span className="absolute top-0 w-7 h-[3px] rounded-b-full bg-[#059669]" />
        )}
        <ThreeDTabIcon tab={tab} active={isActive} />
        <span
          className={`text-[11px] leading-none transition-colors duration-150 ${
            isActive ? 'text-[#059669] font-bold' : 'text-[#64748B] font-medium'
          }`}
        >
          {label}
        </span>
      </button>
    );
  };

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[406px] z-40 pb-[env(safe-area-inset-bottom)]">
      <nav
        aria-label="Bottom Navigation"
        className="relative h-[66px] drop-shadow-[0_8px_24px_rgba(15,23,42,0.10)]"
      >
        {/* Curved Dock SVG Surface */}
        <svg
          viewBox="0 0 400 66"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <path
            d="M 22 0.75 L 150 0.75 C 164 0.75 168 30 200 30 C 232 30 236 0.75 250 0.75 L 378 0.75 Q 399.25 0.75 399.25 22 L 399.25 44 Q 399.25 65.25 378 65.25 L 22 65.25 Q 0.75 65.25 0.75 44 L 0.75 22 Q 0.75 0.75 22 0.75 Z"
            fill="#FFFFFF"
            stroke="#F1F5F9"
            strokeWidth="1.2"
          />
        </svg>

        {/* 5-Column Interactive Dock Items */}
        <div className="relative z-10 grid grid-cols-5 h-full items-center">
          <NavItem tab="home" label={labels.home} />
          <NavItem tab="buy" label={labels.buy} />

          {/* Center Elevated Floating P-Wallet Icon */}
          <div className="relative flex flex-col items-center justify-end h-full pb-2">
            <button
              type="button"
              onClick={() => navigateTab('gift')}
              aria-label={labels.gift}
              className="absolute -top-5 left-1/2 -translate-x-1/2 w-[56px] h-[56px] flex items-center justify-center cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
            >
              <img
                src="./paylink-wallet-fab.png"
                alt={labels.gift}
                className={`w-[56px] h-[56px] object-contain select-none transition-all duration-150 ${
                  activeTab === 'gift'
                    ? 'drop-shadow-[0_6px_14px_rgba(5,150,105,0.45)] brightness-105'
                    : 'drop-shadow-[0_5px_10px_rgba(15,23,42,0.18)] hover:drop-shadow-[0_6px_14px_rgba(5,150,105,0.35)]'
                }`}
              />
            </button>
            <span
              className={`text-[11px] leading-none transition-colors duration-150 ${
                activeTab === 'gift'
                  ? 'font-bold text-[#059669]'
                  : 'font-medium text-[#64748B]'
              }`}
            >
              {labels.gift}
            </span>
          </div>

          <NavItem tab="withdraw" label={labels.withdraw} />
          <NavItem tab="profile" label={labels.profile} />
        </div>
      </nav>
    </div>
  );
}
