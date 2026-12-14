import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { INITIAL_TEAM, INITIAL_USER, PROMO_CODES } from '../data/mockData';

const STORAGE_KEY = 'paylink_app_state_v1';

const AppContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        isAuthenticated: parsed.isAuthenticated ?? true,
        lang: parsed.lang || 'bn',
        user: { ...INITIAL_USER, ...(parsed.user || {}) },
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        team: Array.isArray(parsed.team)
          ? parsed.team.map((m, idx) => ({ ...(INITIAL_TEAM[idx] || {}), ...m }))
          : INITIAL_TEAM,
        usedPromoCodes: Array.isArray(parsed.usedPromoCodes) ? parsed.usedPromoCodes : [],
        supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : [],
      };
    }
  } catch {
    // Fallback to clean initial state
  }
  return {
    isAuthenticated: true,
    lang: 'bn',
    user: INITIAL_USER,
    transactions: [],
    team: INITIAL_TEAM,
    usedPromoCodes: [],
    supportTickets: [],
  };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'buy' | 'gift' | 'withdraw' | 'profile'
  const [subPage, setSubPageState] = useState(null); // null | 'balance-details' | 'team' | 'history' | 'security' | 'support' | 'tutorial' | 'buy-checkout'
  const [checkoutPkg, setCheckoutPkg] = useState(null);
  const [historyFilter, setHistoryFilter] = useState('all'); // 'all' | 'buy' | 'withdraw' | 'gift'
  const [hideBalance, setHideBalance] = useState(false);
  const [toast, setToast] = useState(null);
  const navRef = useRef({ activeTab, subPage, isAuthenticated: state.isAuthenticated, lang: state.lang });
  const lastBackPressRef = useRef(0);

  useEffect(() => {
    navRef.current = {
      activeTab,
      subPage,
      isAuthenticated: state.isAuthenticated,
      lang: state.lang,
    };
  }, [activeTab, subPage, state.isAuthenticated, state.lang]);

  useEffect(() => {
    const onPopState = () => {
      const curr = navRef.current;
      if (!curr.isAuthenticated) return;
      if (curr.subPage) {
        setSubPageState(null);
        window.scrollTo(0, 0);
      } else if (curr.activeTab !== 'home') {
        setActiveTab('home');
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener('popstate', onPopState);

    let capListener = null;
    try {
      capListener = CapApp.addListener('backButton', () => {
        const curr = navRef.current;
        if (!curr.isAuthenticated) {
          CapApp.exitApp();
          return;
        }
        if (curr.subPage) {
          setSubPageState(null);
          window.scrollTo(0, 0);
          return;
        }
        if (curr.activeTab !== 'home') {
          setActiveTab('home');
          window.scrollTo(0, 0);
          return;
        }
        const now = Date.now();
        if (now - lastBackPressRef.current < 2000) {
          CapApp.exitApp();
        } else {
          lastBackPressRef.current = now;
          showToast(
            curr.lang === 'bn'
              ? 'অ্যাপ থেকে বের হতে আবার ব্যাক চাপুন'
              : 'Press back again to exit'
          );
        }
      });
    } catch {
      // Ignore outside Capacitor native runtime
    }

    return () => {
      window.removeEventListener('popstate', onPopState);
      if (capListener && typeof capListener.then === 'function') {
        capListener.then((handle) => handle?.remove?.()).catch(() => {});
      }
    };
  }, []);

  const toggleHideBalance = () => setHideBalance((prev) => !prev);

  const setSubPage = (page) => {
    setSubPageState(page);
    if (page) {
      window.history.pushState({ tab: navRef.current.activeTab, subPage: page }, '');
    }
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2600 ? null : prev));
    }, 2800);
  };

  const navigateTab = (tab) => {
    setSubPageState(null);
    setActiveTab(tab);
    if (tab !== 'home') {
      window.history.pushState({ tab, subPage: null }, '');
    }
    window.scrollTo(0, 0);
  };

  const openCheckout = (pkg) => {
    setCheckoutPkg(pkg);
    setSubPage('buy-checkout');
  };

  const openHistory = (filter = 'all') => {
    setHistoryFilter(filter);
    setSubPage('history');
  };

  const copyUserId = () => {
    const idText = state.user.id;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(idText).catch(() => {});
    }
    showToast(
      state.lang === 'bn' ? `আইডি ${idText} কপি করা হয়েছে` : `ID ${idText} copied`
    );
  };

  const setLanguage = (lang) => {
    setState((prev) => ({ ...prev, lang }));
    showToast(lang === 'bn' ? 'ভাষা বাংলা নির্ধারণ করা হয়েছে' : 'Language set to English');
  };

  const placeBuyOrder = ({ pkg, trxId, senderNumber }) => {
    const totalCredit = Number((pkg.amount + pkg.bonusAmount).toFixed(2));
    const tx = {
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      type: 'buy',
      method: pkg.method,
      amount: pkg.amount,
      bonus: pkg.bonusAmount,
      bonusRate: pkg.bonusRate,
      trxId: trxId.trim().toUpperCase(),
      senderNumber: senderNumber.trim(),
      status: 'completed',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        balance: Number((prev.user.balance + totalCredit).toFixed(2)),
        todayIncome: Number((prev.user.todayIncome + pkg.bonusAmount).toFixed(2)),
        totalBonus: Number((prev.user.totalBonus + pkg.bonusAmount).toFixed(2)),
      },
      transactions: [tx, ...prev.transactions],
    }));

    showToast(
      state.lang === 'bn'
        ? `অর্ডার সফল! ৳${totalCredit.toFixed(2)} ব্যালেন্সে যোগ হয়েছে`
        : `Order successful! ৳${totalCredit.toFixed(2)} added to balance`
    );
  };

  const submitWithdraw = ({ amount, method, accountNumber, autoWithdraw }) => {
    if (amount > state.user.balance) {
      showToast(
        state.lang === 'bn'
          ? 'অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই! প্রথমে কিনুন বা গিফট ক্লেইম করুন।'
          : 'Insufficient balance! Buy balance or claim a gift first.',
        'error'
      );
      return false;
    }

    const tx = {
      id: `WDR-${Math.floor(100000 + Math.random() * 900000)}`,
      type: 'withdraw',
      method,
      amount,
      accountNumber,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const next24h = Date.now() + 24 * 60 * 60 * 1000;

    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        balance: Number((prev.user.balance - amount).toFixed(2)),
        autoWithdraw,
        autoWithdrawEndsAt: autoWithdraw ? next24h : prev.autoWithdrawEndsAt,
      },
      transactions: [tx, ...prev.transactions],
    }));

    showToast(
      state.lang === 'bn'
        ? `৳${amount} উত্তোলন রিকোয়েস্ট জমা হয়েছে!`
        : `Withdraw request for ৳${amount} submitted!`
    );
    return true;
  };

  const updateWalletNumbers = ({ bkashNumber, nagadNumber }) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        bkashNumber: bkashNumber.trim(),
        nagadNumber: nagadNumber.trim(),
      },
    }));
    showToast(
      state.lang === 'bn' ? 'উত্তোলনের নাম্বার আপডেট হয়েছে' : 'Withdrawal numbers updated'
    );
  };

  const toggleAutoWithdraw = (enabled) => {
    const next24h = enabled ? Date.now() + 24 * 60 * 60 * 1000 : null;
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        autoWithdraw: enabled,
        autoWithdrawEndsAt: next24h,
      },
    }));
  };

  const claimDailyGift = () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (state.user.lastCheckinDate === todayStr) {
      showToast(
        state.lang === 'bn'
          ? 'আজকের গিফট বক্স ইতিমধ্যে খোলা হয়েছে!'
          : "Today's gift box already opened!",
        'error'
      );
      return false;
    }

    const boughtToday = state.transactions.some(
      (t) => t.type === 'buy' && t.createdAt.slice(0, 10) === todayStr
    );
    if (!boughtToday) {
      showToast(
        state.lang === 'bn'
          ? 'গিফট বক্স খুলতে আজ অন্তত 1টি টাস্ক কিনুন!'
          : 'Buy at least 1 task today to open the gift box!',
        'error'
      );
      return false;
    }

    const reward = Math.floor(10 + Math.random() * 41); // 10 to 50 BDT
    const tx = {
      id: `GFT-${Math.floor(100000 + Math.random() * 900000)}`,
      type: 'gift',
      method: 'DAILY_GIFT_BOX',
      amount: reward,
      status: 'completed',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        balance: Number((prev.user.balance + reward).toFixed(2)),
        todayIncome: Number((prev.user.todayIncome + reward).toFixed(2)),
        totalBonus: Number((prev.user.totalBonus + reward).toFixed(2)),
        dailyCheckinStreak: prev.user.dailyCheckinStreak + 1,
        lastCheckinDate: todayStr,
      },
      transactions: [tx, ...prev.transactions],
    }));

    showToast(
      state.lang === 'bn'
        ? `অভিনন্দন! গিফট বক্স থেকে ৳${reward} বোনাস পেয়েছেন`
        : `Congrats! You won ৳${reward} from the gift box`
    );
    return true;
  };

  const redeemPromoCode = (code) => {
    const clean = code.trim().toUpperCase();
    const reward = PROMO_CODES[clean];
    if (!reward) {
      showToast(
        state.lang === 'bn' ? 'সঠিক গিফট কোড লিখুন (যেমন: PAYLINK50)' : 'Invalid promo code',
        'error'
      );
      return false;
    }
    if (state.usedPromoCodes.includes(clean)) {
      showToast(
        state.lang === 'bn' ? 'এই গিফট কোডটি আগেই ব্যবহার করেছেন' : 'Promo code already used',
        'error'
      );
      return false;
    }

    const tx = {
      id: `PRM-${Math.floor(100000 + Math.random() * 900000)}`,
      type: 'gift',
      method: clean,
      amount: reward,
      status: 'completed',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        balance: Number((prev.user.balance + reward).toFixed(2)),
        todayIncome: Number((prev.user.todayIncome + reward).toFixed(2)),
        totalBonus: Number((prev.user.totalBonus + reward).toFixed(2)),
      },
      usedPromoCodes: [...prev.usedPromoCodes, clean],
      transactions: [tx, ...prev.transactions],
    }));

    showToast(
      state.lang === 'bn'
        ? `গিফট কোড সফল! ৳${reward} ব্যালেন্সে যোগ হয়েছে`
        : `Promo redeemed! ৳${reward} added`
    );
    return true;
  };

  const submitSupportTicket = ({ subject, message }) => {
    const ticket = {
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      subject,
      message,
      status: 'অপেক্ষমান',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      supportTickets: [ticket, ...prev.supportTickets],
    }));
    showToast(
      state.lang === 'bn'
        ? 'সাপোর্ট টিকিট পাঠানো হয়েছে। দ্রুত উত্তর পাবেন।'
        : 'Support ticket submitted!'
    );
  };

  const toggleTwoFactor = () => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, twoFactorEnabled: !prev.user.twoFactorEnabled },
    }));
    showToast(
      state.lang === 'bn' ? 'সিকিউরিটি সেটিংস আপডেট হয়েছে' : 'Security settings updated'
    );
  };

  const login = ({ phone }) => {
    const cleanPhone = phone.trim() || '01720000147';
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        phone: cleanPhone,
      },
    }));
    setActiveTab('home');
    setSubPage(null);
    showToast(state.lang === 'bn' ? 'সফলভাবে লগইন হয়েছে!' : 'Logged in successfully!');
  };

  const register = ({ name, phone }) => {
    const newId = String(Math.floor(10200 + Math.random() * 89000));
    const cleanName = name.trim() || `ইউজার ${newId}`;
    const cleanPhone = phone.trim() || '01700000000';
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...INITIAL_USER,
        id: newId,
        name: cleanName,
        initial: cleanName.charAt(0).toUpperCase(),
        phone: cleanPhone,
        bkashNumber: cleanPhone,
        nagadNumber: cleanPhone,
      },
      transactions: [],
      usedPromoCodes: [],
    }));
    setActiveTab('home');
    setSubPage(null);
    showToast(
      state.lang === 'bn'
        ? `অ্যাকাউন্ট তৈরি সফল! আপনার আইডি: ${newId}`
        : `Account created! Your ID: ${newId}`
    );
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setSubPage(null);
    showToast(state.lang === 'bn' ? 'লগ আউট সম্পন্ন হয়েছে' : 'Logged out');
  };

  const refreshData = () => {
    showToast(
      state.lang === 'bn' ? 'ড্যাশবোর্ড তথ্য আপডেট করা হয়েছে' : 'Dashboard refreshed'
    );
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        activeTab,
        subPage,
        checkoutPkg,
        historyFilter,
        hideBalance,
        toast,
        setSubPage,
        navigateTab,
        openCheckout,
        openHistory,
        toggleHideBalance,
        setHistoryFilter,
        copyUserId,
        setLanguage,
        placeBuyOrder,
        submitWithdraw,
        updateWalletNumbers,
        toggleAutoWithdraw,
        claimDailyGift,
        redeemPromoCode,
        submitSupportTicket,
        toggleTwoFactor,
        login,
        register,
        logout,
        refreshData,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
