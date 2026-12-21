import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Capacitor } from '@capacitor/core';
import { RefreshCw, WifiOff } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './screens/HomeScreen';
import { BuyScreen } from './screens/BuyScreen';
import { GiftScreen } from './screens/GiftScreen';
import { WithdrawScreen } from './screens/WithdrawScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { AuthScreen } from './screens/AuthScreen';
import { InviteLandingScreen } from './screens/InviteLandingScreen';
import { BuyCheckoutPage } from './screens/BuyCheckoutPage';
import { AdminPanel } from './admin/AdminPanel';
import {
  BalanceDetailsPage,
  HistoryPage,
  SecurityPage,
  SupportPage,
  TeamPage,
  TutorialPage,
} from './screens/SubPages';

function ToastBanner() {
  const { toast } = useApp();
  if (!toast) return null;

  return (
    <div className="fixed top-[68px] left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-32px)] max-w-[390px] pointer-events-none">
      <div
        key={toast.id}
        className={`paylink-toast-enter px-4 py-2.5 rounded-2xl shadow-lg text-xs font-semibold text-white text-center backdrop-blur-md ${
          toast.type === 'error' ? 'bg-rose-600/95' : 'bg-[#0D8E5A]/95'
        }`}
      >
        {toast.message}
      </div>
    </div>
  );
}

function UpdatePromptModal() {
  const { lang } = useApp();
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if (!import.meta.env.PROD) return;

    const currentBuild = typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : '';

    const checkVersion = async () => {
      try {
        const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.version && currentBuild && String(data.version) !== String(currentBuild)) {
          setUpdateAvailable(true);
        }
      } catch {
        // Ignore network/offline errors
      }
    };

    const initialTimer = setTimeout(checkVersion, 3000);
    const interval = setInterval(checkVersion, 10 * 60 * 1000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') checkVersion();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  if (!updateAvailable) return null;

  const handleUpdate = () => {
    const cleanUrl = `${window.location.origin}${window.location.pathname}?v=${Date.now()}`;
    window.location.replace(cleanUrl);
  };

  return createPortal(
    <div className="paylink-backdrop-enter fixed inset-0 z-[120] bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-5">
      <div className="paylink-sheet-enter bg-white w-full max-w-[360px] rounded-3xl p-6 text-center shadow-2xl border border-emerald-100">
        <div className="w-16 h-16 rounded-2xl mx-auto overflow-hidden border border-emerald-100 shadow-sm bg-white">
          <img
            src="./paylink-logo.jpg"
            alt="PayLink"
            className="w-full h-full object-cover"
          />
        </div>

        <h3 className="mt-4 text-lg font-bold text-slate-900">
          {lang === 'bn' ? 'নতুন আপডেট পাওয়া গেছে!' : 'New Update Available!'}
        </h3>
        <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
          {lang === 'bn'
            ? 'PayLink-এর নতুন ডিজাইন ও সুবিধা পেতে নিচের আপডেট বাটনে ক্লিক করুন।'
            : 'Tap Update below to load the latest version of PayLink.'}
        </p>

        <button
          type="button"
          onClick={handleUpdate}
          className="mt-5 w-full py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-md shadow-emerald-600/25 flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>{lang === 'bn' ? 'এখনই আপডেট করুন' : 'Update Now'}</span>
        </button>
      </div>
    </div>,
    document.body
  );
}

function OfflineOverlay() {
  const { lang } = useApp();
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!isOffline) return null;

  return createPortal(
    <div className="paylink-backdrop-enter fixed inset-0 z-[130] bg-gradient-to-b from-[#F0FDF4] via-white to-[#F8FAFC] flex items-center justify-center p-5">
      <div className="paylink-sheet-enter bg-white w-full max-w-[360px] rounded-3xl p-6 text-center shadow-xl border border-emerald-100">
        <div className="w-16 h-16 rounded-2xl mx-auto overflow-hidden border border-emerald-100 shadow-xs bg-white mb-3">
          <img
            src="./paylink-logo.jpg"
            alt="PayLink"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="w-13 h-13 rounded-2xl bg-emerald-50 text-[#059669] flex items-center justify-center mx-auto">
          <WifiOff className="w-6 h-6" />
        </div>

        <h3 className="mt-3.5 text-lg font-extrabold text-slate-900">
          {lang === 'bn' ? 'ইন্টারনেট সংযোগ নেই' : 'No Internet Connection'}
        </h3>
        <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
          {lang === 'bn'
            ? 'PayLink অ্যাপটি ব্যবহার করতে অনুগ্রহ করে আপনার ফোনের মোবাইল ডাটা বা ওয়াই-ফাই (Wi-Fi) চালু করুন।'
            : 'Please turn on Mobile Data or Wi-Fi to continue using PayLink.'}
        </p>

        <button
          type="button"
          onClick={() => {
            if (navigator.onLine) {
              setIsOffline(false);
            } else {
              window.location.reload();
            }
          }}
          className="mt-5 w-full py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-md shadow-emerald-600/25 flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>{lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Try Again'}</span>
        </button>
      </div>
    </div>,
    document.body
  );
}

function AppShell() {
  const { isAuthenticated, authLoading, showInviteLanding, activeTab, subPage, appSettings } = useApp();

  if (appSettings?.maintenance_mode) {
    return (
      <div className="min-h-screen w-full bg-[#E5ECE8] flex justify-center">
        <div className="w-full max-w-[430px] min-h-screen bg-[#F7F9F8] flex items-center justify-center p-5">
          <div className="bg-white rounded-3xl border border-emerald-100 p-6 text-center shadow-lg space-y-3">
            <img
              src="./paylink-logo.jpg"
              alt="PayLink"
              className="w-16 h-16 rounded-2xl object-cover mx-auto border border-emerald-100"
            />
            <h2 className="text-lg font-extrabold text-slate-900">সার্ভার রক্ষণাবেক্ষণ চলছে</h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              {appSettings?.maintenance_message_bn ||
                'সাইট রক্ষণাবেক্ষণের কাজ চলছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const renderMainContent = () => {
    if (authLoading) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F9F8] gap-3">
          <img
            src="./paylink-logo.jpg"
            alt="PayLink"
            className="w-16 h-16 rounded-2xl object-cover shadow-sm"
          />
          <div className="w-6 h-6 border-2 border-[#059669] border-t-transparent rounded-full animate-spin" />
        </div>
      );
    }

    if (!isAuthenticated) {
      if (import.meta.env.PROD && !Capacitor.isNativePlatform()) {
        return <InviteLandingScreen />;
      }
      return showInviteLanding ? <InviteLandingScreen /> : <AuthScreen />;
    }

    if (subPage === 'buy-checkout') return <BuyCheckoutPage />;
    if (subPage === 'balance-details') return <BalanceDetailsPage />;
    if (subPage === 'team') return <TeamPage />;
    if (subPage === 'history') return <HistoryPage />;
    if (subPage === 'security') return <SecurityPage />;
    if (subPage === 'support') return <SupportPage />;
    if (subPage === 'tutorial') return <TutorialPage />;

    switch (activeTab) {
      case 'home':
        return <HomeScreen />;
      case 'buy':
        return <BuyScreen />;
      case 'gift':
        return <GiftScreen />;
      case 'withdraw':
        return <WithdrawScreen />;
      case 'profile':
        return <ProfileScreen />;
      default:
        return <HomeScreen />;
    }
  };

  const pageKey = !isAuthenticated ? 'auth' : subPage || activeTab;

  return (
    <div className="min-h-screen w-full bg-[#E5ECE8] flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-[#F7F9F8] shadow-[0_18px_50px_rgba(15,23,42,0.12)] relative overflow-x-hidden">
        <ToastBanner />
        <OfflineOverlay />
        <UpdatePromptModal />
        <div key={pageKey} className="paylink-page-enter">
          {renderMainContent()}
        </div>
        {isAuthenticated && subPage !== 'buy-checkout' && <BottomNav />}
      </div>
    </div>
  );
}

export default function App() {
  const isAdminRoute =
    typeof window !== 'undefined' &&
    (window.location.pathname.startsWith('/admin') ||
      window.location.hash.startsWith('#/admin'));

  if (isAdminRoute) {
    return <AdminPanel />;
  }

  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
