import React from 'react';
import { Copy } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function TopHeader({ title = null }) {
  const { user, lang, copyUserId } = useApp();

  return (
    <header className="sticky top-0 z-30 h-[60px] bg-white border-b border-slate-100 px-3.5 flex items-center justify-between relative overflow-hidden">
      <div className="flex items-center shrink-0">
        <img
          src="./paylink-header-logo.jpg"
          alt="PayLink"
          width={144}
          height={36}
          className="h-9 max-h-[44px] w-auto object-contain mix-blend-multiply select-none"
        />
      </div>

      {title && (
        <span className="text-[16px] font-semibold text-slate-800 absolute left-1/2 -translate-x-1/2 pointer-events-none">
          {title}
        </span>
      )}

      <button
        onClick={copyUserId}
        type="button"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/80 hover:bg-emerald-50 hover:border-emerald-200 transition-colors text-xs font-medium text-slate-700 cursor-pointer shrink-0"
      >
        <span>ID: {user.id}</span>
        <Copy className="w-3.5 h-3.5 text-[#0D8E5A]" />
        <span className="text-[#0D8E5A] font-semibold">
          {lang === 'bn' ? 'কপি' : 'Copy'}
        </span>
      </button>
    </header>
  );
}
