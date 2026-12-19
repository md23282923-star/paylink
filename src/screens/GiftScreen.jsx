import React from 'react';
import { Copy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TopHeader } from '../components/TopHeader';
import { PayLinkBadge } from '../components/BrandIcons';

export function GiftScreen() {
  const { user, lang, showToast } = useApp();
  const inviteLink = `https://md23282923-star.github.io/paylink/?ref=${user.id}`;

  const copyInviteLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(inviteLink).catch(() => {});
    }
    showToast(
      lang === 'bn' ? 'আমন্ত্রণ লিংক কপি করা হয়েছে!' : 'Invite link copied!'
    );
  };

  return (
    <div className="pb-28">
      <TopHeader />

      <div className="px-4 pt-3.5 space-y-3.5">
        <h1 className="text-[17px] font-bold text-slate-900">
          {lang === 'bn' ? 'গিফট ও রেফার বোনাস' : 'Gift & Refer Bonus'}
        </h1>
        {/* Top Emerald Invite Hero Card */}
        <div className="paylink-hero-gradient rounded-[22px] p-5 text-white flex items-center gap-3.5">
          <div className="w-13 h-13 rounded-2xl bg-white p-1.5 shadow-sm shrink-0 relative z-10 flex items-center justify-center">
            <PayLinkBadge size="md" />
          </div>
          <div className="relative z-10">
            <p className="text-[15px] font-bold leading-snug text-white">
              {lang === 'bn' ? (
                <>
                  বন্ধুদের আমন্ত্রণ জানান,
                  <br />
                  <span className="text-emerald-100">আনলিমিটেড বোনাস</span> আয় করুন!
                </>
              ) : (
                <>
                  Invite your friends,
                  <br />
                  earn <span className="text-emerald-100">Unlimited Bonus!</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Level 1 (Direct Refer) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-[#059669] text-white text-xs font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <h2 className="text-[15px] font-bold text-slate-900">
              {lang === 'bn' ? 'লেভেল 1 (সরাসরি রেফার)' : 'Level 1 (Direct Refer)'}
            </h2>
          </div>

          <ul className="space-y-2 pl-2 text-xs text-slate-700 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#059669] mt-1.5 shrink-0" />
              <span>
                <strong className="text-slate-900">
                  {lang === 'bn' ? 'দৈনিক রেফার কমিশন:' : 'Daily Refer Commission:'}
                </strong>{' '}
                ৳ 10 {lang === 'bn' ? '(প্রতিদিন কাজ করলে)' : '(on daily task)'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#059669] mt-1.5 shrink-0" />
              <span>
                <strong className="text-slate-900">
                  {lang === 'bn' ? 'রেফার বোনাস:' : 'Refer Bonus:'}
                </strong>{' '}
                ৳ 330{' '}
                {lang === 'bn' ? '(30 দিন কাজ পূর্ণ করলে)' : '(after 30 days of tasks)'}
              </span>
            </li>
          </ul>
        </div>

        {/* Level 2 (Indirect Refer) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-[#059669] text-white text-xs font-bold flex items-center justify-center shrink-0">
              2
            </span>
            <h2 className="text-[15px] font-bold text-slate-900">
              {lang === 'bn' ? 'লেভেল 2 (ইনডাইরেক্ট রেফার)' : 'Level 2 (Indirect Refer)'}
            </h2>
          </div>

          <ul className="space-y-2 pl-2 text-xs text-slate-700 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#059669] mt-1.5 shrink-0" />
              <span>
                <strong className="text-slate-900">
                  {lang === 'bn' ? 'রেফার বোনাস:' : 'Refer Bonus:'}
                </strong>{' '}
                ৳ 110{' '}
                {lang === 'bn'
                  ? '(আপনার রেফার করা ইউজার কাউকে রেফার করলে এবং সে 30 দিন কাজ পূর্ণ করলে)'
                  : '(when your referral invites someone who completes 30 days)'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#059669] mt-1.5 shrink-0" />
              <span>
                {lang === 'bn'
                  ? 'দৈনিক কমিশন নেই, 30 দিন কাজ করলে ৳ 110 বোনাস'
                  : 'No daily commission, ৳ 110 bonus after 30 days'}
              </span>
            </li>
          </ul>
        </div>

        {/* Invite Link Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900">
            {lang === 'bn' ? 'আপনার আমন্ত্রণ লিংক' : 'Your Invite Link'}
          </h3>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-1.5 pl-3 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700 truncate">
              {inviteLink}
            </span>
            <button
              type="button"
              onClick={copyInviteLink}
              className="shrink-0 bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'কপি করুন' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
