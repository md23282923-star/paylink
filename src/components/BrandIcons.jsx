import React from 'react';

export function PayLinkBadge({ size = 'sm' }) {
  const sizes = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-12 h-12 rounded-xl',
    lg: 'w-24 h-24 rounded-2xl',
  };
  return (
    <img
      src="./paylink-logo.jpg"
      alt="PayLink Logo"
      className={`${sizes[size] || sizes.sm} object-cover border border-emerald-200/80 shadow-xs shrink-0 bg-white`}
    />
  );
}

export function BkashIcon({ className = 'w-11 h-11 rounded-xl' }) {
  return (
    <img
      src="./bkash-logo.png"
      alt="bKash"
      className={`${className} object-cover shrink-0 shadow-xs bg-[#E2136E]`}
    />
  );
}

export function NagadIcon({ className = 'w-11 h-11 rounded-xl' }) {
  return (
    <img
      src="./nagad-logo.jpg"
      alt="Nagad"
      className={`${className} object-cover shrink-0 shadow-xs bg-white`}
    />
  );
}
