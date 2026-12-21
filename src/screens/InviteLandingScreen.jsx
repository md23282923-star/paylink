import React, { useEffect, useRef } from 'react';
import { ArrowRight, Download, ShieldCheck, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APK_DOWNLOAD_URL } from '../lib/supabase';

export function InviteLandingScreen() {
  const { lang, pendingRefCode, continueToWebRegister, showToast } = useApp();
  const autoTriggeredRef = useRef(false);

  const triggerApkDownload = (isAuto = false) => {
    if (pendingRefCode && navigator.clipboard && !isAuto) {
      navigator.clipboard.writeText(`PAYLINK-REF:${pendingRefCode}`).catch(() => {});
    }
    const link = document.createElement('a');
    link.href = APK_DOWNLOAD_URL;
    link.setAttribute('download', 'PayLink.apk');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (!isAuto) {
      showToast(
        lang === 'bn'
          ? 'PayLink অ্যাপ ডাউনলোড শুরু হয়েছে!'
          : 'PayLink APK download started!'
      );
    }
  };

  useEffect(() => {
    if (autoTriggeredRef.current) return;
    autoTriggeredRef.current = true;
    const timer = setTimeout(() => {
      triggerApkDownload(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col justify-between px-5 py-7"
      style={{
        background: 'linear-gradient(180deg, #F0FDF4 0%, #FFFFFF 48%, #F8FAFC 100%)',
      }}
    >
      <div className="flex justify-center pt-2">
        <img
          src="./paylink-auth-logo.png"
          alt="PayLink"
          className="w-48 h-auto object-contain select-none"
        />
      </div>

      <div className="my-auto w-full max-w-sm mx-auto space-y-4">
        <div className="bg-white rounded-3xl border border-emerald-200/80 p-6 shadow-sm flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#059669] flex items-center justify-center">
            <Smartphone className="w-7 h-7" />
          </div>

          <h1 className="text-lg font-extrabold text-slate-900">
            {lang === 'bn'
              ? 'PayLink অ্যাপে আপনাকে স্বাগতম!'
              : 'Welcome to PayLink App!'}
          </h1>

          <div className="w-full space-y-3 pt-1">
            <button
              type="button"
              onClick={() => triggerApkDownload(false)}
              className="w-full py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>
                {lang === 'bn' ? 'PayLink অ্যাপ ডাউনলোড করুন (APK)' : 'Download PayLink APK'}
              </span>
            </button>

            <button
              type="button"
              onClick={continueToWebRegister}
              className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>
                {lang === 'bn'
                  ? 'ওয়েবসাইটেই অ্যাকাউন্ট খুলুন'
                  : 'Register on Website Instead'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>
          {lang === 'bn'
            ? 'PayLink সুরক্ষিত এনক্রিপ্টেড পেমেন্ট সিস্টেম'
            : 'PayLink Encrypted Payment System'}
        </span>
      </div>
    </div>
  );
}
