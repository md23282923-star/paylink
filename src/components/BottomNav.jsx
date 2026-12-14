import React from 'react';
import { Home, ShoppingCart, User, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';

function SolidTabIcon({ tab }) {
  switch (tab) {
    case 'home':
      return (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px] text-[#059669]" fill="currentColor">
          <path d="M11.47 3.84a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.06l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 0 0 1.061 1.06l8.69-8.69Z" />
          <path d="m12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z" />
        </svg>
      );
    case 'buy':
      return (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px] text-[#059669]" fill="currentColor">
          <path d="M2.25 2.25a.75.75 0 0 0 0 1.5h1.386c.17 0 .318.114.362.278l2.558 9.592a3.752 3.752 0 0 0-2.806 3.63c0 .414.336.75.75.75h15.75a.75.75 0 0 0 0-1.5H5.378A2.25 2.25 0 0 1 7.5 15h11.218a.75.75 0 0 0 .674-.421 60.358 60.358 0 0 0 2.96-7.228.75.75 0 0 0-.525-.965A60.864 60.864 0 0 0 5.68 4.509l-.232-.867A1.875 1.875 0 0 0 3.636 2.25H2.25ZM3.75 20.25a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0ZM16.5 20.25a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Z" />
        </svg>
      );
    case 'withdraw':
      return (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px] text-[#059669]" fill="currentColor">
          <path d="M2.273 5.625A4.483 4.483 0 0 1 5.25 4.5h13.5c1.141 0 2.183.425 2.977 1.125A3 3 0 0 0 18.75 3H5.25a3 3 0 0 0-2.977 2.625ZM2.273 8.625A4.483 4.483 0 0 1 5.25 7.5h13.5c1.141 0 2.183.425 2.977 1.125A3 3 0 0 0 18.75 6H5.25a3 3 0 0 0-2.977 2.625ZM5.25 9a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h13.5a3 3 0 0 0 3-3v-6a3 3 0 0 0-3-3H15a.75.75 0 0 0-.75.75 2.25 2.25 0 0 1-4.5 0A.75.75 0 0 0 9 9H5.25Z" />
        </svg>
      );
    case 'profile':
    default:
      return (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px] text-[#059669]" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
            clipRule="evenodd"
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

  const NavItem = ({ tab, icon: OutlineIcon, label }) => {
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
        {isActive ? (
          <SolidTabIcon tab={tab} />
        ) : (
          <OutlineIcon
            className="w-[21px] h-[21px] text-[#64748B] transition-colors duration-150"
            strokeWidth={1.75}
          />
        )}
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
        {/* Curved Dock SVG Surface with smooth center concave notch + crisp 1px #F1F5F9 border */}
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
          <NavItem tab="home" icon={Home} label={labels.home} />
          <NavItem tab="buy" icon={ShoppingCart} label={labels.buy} />

          {/* Center Elevated Floating P-Wallet Icon (no round border or ring) */}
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

          <NavItem tab="withdraw" icon={Wallet} label={labels.withdraw} />
          <NavItem tab="profile" icon={User} label={labels.profile} />
        </div>
      </nav>
    </div>
  );
}
