import React from 'react';
import { Download, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APK_DOWNLOAD_URL } from '../lib/supabase';

export function InviteLandingScreen() {
  const { lang, pendingRefCode, showToast } = useApp();

  const triggerApkDownload = () => {
    if (pendingRefCode && navigator.clipboard) {
      navigator.clipboard.writeText(`PAYLINK-REF:${pendingRefCode}`).catch(() => {});
    }
    const link = document.createElement('a');
    link.href = APK_DOWNLOAD_URL;
    link.setAttribute('download', 'PayLink.apk');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(
      lang === 'bn'
        ? 'PayLink অ্যাপ ডাউনলোড শুরু হয়েছে!'
        : 'PayLink APK download started!'
    );
  };

  return (
    <div
      className="min-h-screen flex flex-col px-5 pt-10 pb-8"
      style={{
        background: 'linear-gradient(180deg, #F0FDF4 0%, #FFFFFF 48%, #F8FAFC 100%)',
      }}
    >
      <div className="flex flex-col items-center text-center">
        <div className="overflow-hidden -mb-4">
          <img
            src="./paylink-auth-logo.png"
            alt="PayLink"
            className="w-48 h-auto object-contain select-none"
            style={{ clipPath: 'inset(0 0 11% 0)' }}
          />
        </div>
        <p className="text-xs font-semibold text-slate-600">
          {lang === 'bn'
            ? 'ডিজিটাল নিরাপদ লেনদেন প্ল্যাটফর্ম'
            : 'Digital Secure Transaction Platform'}
        </p>
      </div>

      <div className="w-full max-w-sm mx-auto mt-6">
        <div className="bg-white rounded-3xl border border-emerald-200/80 p-6 shadow-sm flex flex-col items-center text-center gap-4">
          <h1 className="text-lg font-extrabold text-slate-900">
            {lang === 'bn'
              ? 'PayLink অ্যাপে আপনাকে স্বাগতম!'
              : 'Welcome to PayLink App!'}
          </h1>

          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#059669] flex items-center justify-center">
            <Smartphone className="w-7 h-7" />
          </div>

          <button
            type="button"
            onClick={triggerApkDownload}
            className="w-full py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer mt-1"
          >
            <Download className="w-4 h-4" />
            <span>
              {lang === 'bn' ? 'PayLink অ্যাপ ডাউনলোড করুন (APK)' : 'Download PayLink APK'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
