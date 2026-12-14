import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './screens/HomeScreen';
import { BuyScreen } from './screens/BuyScreen';
import { GiftScreen } from './screens/GiftScreen';
import { WithdrawScreen } from './screens/WithdrawScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { AuthScreen } from './screens/AuthScreen';
import { BuyCheckoutPage } from './screens/BuyCheckoutPage';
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

function AppShell() {
  const { isAuthenticated, activeTab, subPage } = useApp();

  const renderMainContent = () => {
    if (!isAuthenticated) {
      return <AuthScreen />;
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
        <div key={pageKey} className="paylink-page-enter">
          {renderMainContent()}
        </div>
        {isAuthenticated && subPage !== 'buy-checkout' && <BottomNav />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
