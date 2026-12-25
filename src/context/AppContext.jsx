import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { INITIAL_USER, PROMO_CODES } from '../data/mockData';
import {
  claimPendingReferral,
  phoneToAuthEmail,
  savePendingReferral,
  supabase,
} from '../lib/supabase';
import {
  DEFAULT_ROTATION_CONFIG,
  cancelBdpayDeposit,
  clearLockedOrder,
  createBdpayDeposit,
  getStoredLockedOrder,
  lockOrderSnapshot,
  updateStoredLockedOrder,
} from '../services/orderService';
import { getDeviceId } from '../utils/deviceId';

const STORAGE_KEY = 'paylink_app_state_v2';
const PENDING_REF_KEY = 'paylink_pending_ref';
const ONLINE_WALLETS_KEY = 'paylink_online_wallets_v1';

const EMPTY_REFERRAL_SUMMARY = {
  totalCommission: 0,
  totalBonus: 0,
  todayCommission: 0,
  todayBonus: 0,
};

const AppContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const hasCachedSession = Boolean(parsed.isAuthenticated && parsed.user?.authId);
      return {
        isAuthenticated: hasCachedSession,
        authLoading: false,
        lang: parsed.lang || 'bn',
        user: { ...INITIAL_USER, ...(parsed.user || {}) },
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        withdrawalAccounts: Array.isArray(parsed.withdrawalAccounts)
          ? parsed.withdrawalAccounts
          : [],
        team: Array.isArray(parsed.team) ? parsed.team : [],
        referralSummary: parsed.referralSummary
          ? { ...EMPTY_REFERRAL_SUMMARY, ...parsed.referralSummary }
          : EMPTY_REFERRAL_SUMMARY,
        usedPromoCodes: Array.isArray(parsed.usedPromoCodes) ? parsed.usedPromoCodes : [],
        supportTickets: [],
      };
    }
  } catch {
    // Fallback to clean initial state
  }
  return {
    isAuthenticated: false,
    authLoading: false,
    lang: 'bn',
    user: INITIAL_USER,
    transactions: [],
    withdrawalAccounts: [],
    team: [],
    referralSummary: EMPTY_REFERRAL_SUMMARY,
    usedPromoCodes: [],
    supportTickets: [],
  };
}

function mapProfileRow(row, fallbackPhone = '') {
  const name = row?.full_name || `ইউজার ${row?.display_id || '10160'}`;
  const todayStr = new Date().toISOString().slice(0, 10);
  const isSameIncomeDay = !row?.last_income_date || row.last_income_date === todayStr;
  return {
    ...INITIAL_USER,
    authId: row?.id || null,
    id: String(row?.display_id || '10160'),
    name,
    initial: name.trim().charAt(0).toUpperCase() || 'U',
    phone: row?.phone || fallbackPhone,
    balance: Number(row?.balance || 0),
    todayIncome: isSameIncomeDay ? Number(row?.today_income || 0) : 0,
    totalBonus: Number(row?.total_bonus || 0),
    bkashNumber: row?.bkash_number || row?.phone || fallbackPhone,
    nagadNumber: row?.nagad_number || row?.phone || fallbackPhone,
    autoWithdraw: Boolean(row?.auto_withdraw),
    autoWithdrawAmount:
      row?.auto_withdraw_amount != null && Number(row.auto_withdraw_amount) > 0
        ? Number(row.auto_withdraw_amount)
        : null,
    autoWithdrawEndsAt: row?.auto_withdraw_ends_at
      ? new Date(row.auto_withdraw_ends_at).getTime()
      : null,
    dailyCheckinStreak: Number(row?.daily_checkin_streak || 0),
    lastCheckinDate: row?.last_checkin_date || null,
    referredBy: row?.referred_by || null,
  };
}

function mapTransactionRow(row) {
  return {
    id: row.ref_code || row.id,
    dbId: row.id,
    type: row.type,
    method: row.method,
    amount: Number(row.amount || 0),
    bonus: Number(row.bonus || 0),
    bonusRate: Number(row.bonus_rate || 0),
    trxId: row.trx_id || '',
    accountNumber: row.account_number || '',
    status: row.status || 'completed',
    releaseAt: row.release_at || null,
    isAuto: Boolean(row.is_auto),
    createdAt: row.created_at,
  };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [activeTab, setActiveTab] = useState('home');
  const [subPage, setSubPageState] = useState(null);
  const [checkoutPkg, setCheckoutPkg] = useState(null);
  const [onlineWallets, setOnlineWallets] = useState(() => {
    try {
      const raw = localStorage.getItem(ONLINE_WALLETS_KEY);
      return raw ? JSON.parse(raw) : { BKASH: null, NAGAD: null };
    } catch {
      return { BKASH: null, NAGAD: null };
    }
  });
  const [historyFilter, setHistoryFilter] = useState('all');
  const [hideBalance, setHideBalance] = useState(false);
  const [toast, setToast] = useState(null);
  const [pendingRefCode, setPendingRefCode] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = (params.get('ref') || '').replace(/\D/g, '');
      if (fromUrl) return fromUrl;
      return localStorage.getItem(PENDING_REF_KEY) || '';
    } catch {
      return '';
    }
  });
  const [showInviteLanding, setShowInviteLanding] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const hasRef = Boolean((params.get('ref') || '').replace(/\D/g, ''));
      return hasRef && !Capacitor.isNativePlatform();
    } catch {
      return false;
    }
  });
  const [rotationConfig, setRotationConfig] = useState(DEFAULT_ROTATION_CONFIG);
  const [appSettings, setAppSettings] = useState({});
  const [lockedOrder, setLockedOrder] = useState(() => getStoredLockedOrder());

  useEffect(() => {
    let active = true;
    const fetchSettings = async () => {
      try {
        const { data } = await supabase
          .from('app_settings')
          .select('settings')
          .eq('id', 1)
          .maybeSingle();
        if (!active || !data?.settings) return;
        setAppSettings(data.settings);
        if (data.settings.task_rotation_config) {
          setRotationConfig({
            ...DEFAULT_ROTATION_CONFIG,
            ...data.settings.task_rotation_config,
          });
        }
      } catch {
        // Ignore transient network errors
      }
    };

    fetchSettings();

    const channel = supabase
      .channel('paylink-app-settings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'app_settings', filter: 'id=eq.1' },
        (payload) => {
          const next = payload?.new?.settings;
          if (!active || !next) return;
          setAppSettings(next);
          if (next.task_rotation_config) {
            setRotationConfig({
              ...DEFAULT_ROTATION_CONFIG,
              ...next.task_rotation_config,
            });
          }
        }
      )
      .subscribe();

    const onVis = () => {
      if (document.visibilityState === 'visible') fetchSettings();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVis);
      supabase.removeChannel(channel);
    };
  }, []);
  const navRef = useRef({
    activeTab,
    subPage,
    isAuthenticated: state.isAuthenticated,
    lang: state.lang,
  });
  const lastBackPressRef = useRef(0);

  useEffect(() => {
    navRef.current = {
      activeTab,
      subPage,
      isAuthenticated: state.isAuthenticated,
      lang: state.lang,
    };
  }, [activeTab, subPage, state.isAuthenticated, state.lang]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2600 ? null : prev));
    }, 2800);
  }, []);

  const setWalletOnline = useCallback((wallet) => {
    if (!wallet?.id || !wallet?.method) return;
    setOnlineWallets((prev) => {
      const next = { ...prev, [wallet.method]: wallet.id };
      try {
        localStorage.setItem(ONLINE_WALLETS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
    if (state.user?.authId) {
      supabase
        .from('profiles')
        .update({ preferred_withdraw_account_id: wallet.id })
        .eq('id', state.user.authId)
        .then(() => {})
        .catch(() => {});
    }
    showToast(
      state.lang === 'bn'
        ? `${wallet.method} নাম্বার অনলাইন করা হয়েছে`
        : `${wallet.method} wallet is now Online`
    );
  }, [showToast, state.lang, state.user?.authId]);

  const syncUserFromSupabase = useCallback(async (authUser) => {
    if (!authUser) {
      setState((prev) => ({
        ...prev,
        isAuthenticated: false,
        authLoading: false,
        user: INITIAL_USER,
        transactions: [],
        usedPromoCodes: [],
      }));
      return null;
    }

    const fallbackPhone =
      authUser.user_metadata?.phone || authUser.email?.split('@')[0] || '';

    let { data: profileRow, error: profileErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (!profileRow && !profileErr) {
      const { data: inserted } = await supabase
        .from('profiles')
        .insert({
          id: authUser.id,
          full_name: authUser.user_metadata?.full_name || 'PayLink User',
          phone: fallbackPhone,
          bkash_number: fallbackPhone,
          nagad_number: fallbackPhone,
          referred_by: authUser.user_metadata?.referred_by || null,
        })
        .select('*')
        .single();
      profileRow = inserted;
    }

    if (profileRow?.is_banned) {
      await supabase.auth.signOut();
      setState((prev) => ({
        ...prev,
        isAuthenticated: false,
        authLoading: false,
        user: INITIAL_USER,
        transactions: [],
        withdrawalAccounts: [],
        team: [],
        usedPromoCodes: [],
      }));
      showToast(
        profileRow.ban_reason
          ? `আপনার অ্যাকাউন্টটি ব্লক করা হয়েছে (${profileRow.ban_reason})`
          : 'আপনার অ্যাকাউন্টটি ব্লক করা হয়েছে। সাপোর্টে যোগাযোগ করুন।',
        'error'
      );
      return null;
    }

    const [
      { data: txRows },
      { data: promoRows },
      { data: refRows },
      { data: earningRows },
      { data: walletRows },
      { data: pendingDepositRows },
    ] = await Promise.all([
      supabase
        .from('transactions')
        .select('*')
        .eq('user_id', authUser.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('used_promo_codes')
        .select('code')
        .eq('user_id', authUser.id),
      supabase
        .from('referrals')
        .select('*')
        .eq('referrer_id', authUser.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('referral_earnings')
        .select('earning_type, amount, earned_date')
        .eq('referrer_id', authUser.id),
      supabase
        .from('withdrawal_accounts')
        .select('*')
        .eq('user_id', authUser.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false }),
      supabase
        .from('deposits')
        .select('id, amount, payment_method, bonus, bonus_rate, trx_id, status, created_at')
        .eq('member_id', authUser.id)
        .not('trx_id', 'is', null)
        .in('status', ['Pending', 'Failed'])
        .order('created_at', { ascending: false }),
    ]);

    const mappedUser = mapProfileRow(profileRow, fallbackPhone);
    const completedTxs = Array.isArray(txRows) ? txRows.map(mapTransactionRow) : [];
    const pendingDeposits = Array.isArray(pendingDepositRows)
      ? pendingDepositRows.map((d) => ({
          id: `BDP-${String(d.id).replace(/-/g, '').slice(0, 10).toUpperCase()}`,
          dbId: d.id,
          type: 'buy',
          method: String(d.payment_method || 'BKASH').toUpperCase(),
          amount: Number(d.amount || 0),
          bonus: Number(d.bonus || 0),
          bonusRate: Number(d.bonus_rate || 0),
          trxId: d.trx_id || '',
          accountNumber: '',
          status: d.status === 'Failed' ? 'rejected' : 'pending',
          createdAt: d.created_at,
        }))
      : [];
    const mappedTxs = [...pendingDeposits, ...completedTxs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const mappedPromos = Array.isArray(promoRows) ? promoRows.map((r) => r.code) : [];
    const mappedWallets = Array.isArray(walletRows) ? walletRows : [];

    if (profileRow?.preferred_withdraw_account_id && mappedWallets.length > 0) {
      const pref = mappedWallets.find((w) => w.id === profileRow.preferred_withdraw_account_id);
      if (pref?.method) {
        setOnlineWallets((prev) => {
          const next = { ...prev, [pref.method]: pref.id };
          try {
            localStorage.setItem(ONLINE_WALLETS_KEY, JSON.stringify(next));
          } catch {
            // Ignore storage error
          }
          return next;
        });
      }
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const mappedTeam = Array.isArray(refRows)
      ? refRows.map((r) => ({
          id: String(r.referred_display_id || ''),
          name: r.referred_name || `ইউজার ${r.referred_display_id}`,
          level: Number(r.level || 1),
          activeDays: Number(r.active_days || 0),
          status: r.last_task_date === todayStr ? 'সক্রিয়' : 'অপেক্ষমান',
          commissionEarned: Number(r.commission_earned || 0),
          bonusEarned: Number(r.bonus_earned || 0),
        }))
      : [];

    const summary = (Array.isArray(earningRows) ? earningRows : []).reduce(
      (acc, row) => {
        const amt = Number(row.amount || 0);
        const isToday = row.earned_date === todayStr;
        if (row.earning_type === 'commission') {
          acc.totalCommission += amt;
          if (isToday) acc.todayCommission += amt;
        } else {
          acc.totalBonus += amt;
          if (isToday) acc.todayBonus += amt;
        }
        return acc;
      },
      { ...EMPTY_REFERRAL_SUMMARY }
    );

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      authLoading: false,
      user: mappedUser,
      transactions: mappedTxs,
      withdrawalAccounts: mappedWallets,
      team: mappedTeam,
      referralSummary: summary,
      usedPromoCodes: mappedPromos,
    }));

    return mappedUser;
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlRef = (params.get('ref') || '').replace(/\D/g, '');
    if (urlRef) {
      try {
        localStorage.setItem(PENDING_REF_KEY, urlRef);
      } catch {
        // Ignore storage error
      }
      savePendingReferral(urlRef);
      return;
    }

    // In Capacitor native app or when no URL ref exists, resolve deferred referral
    const resolveDeferredRef = async () => {
      let existing = '';
      try {
        existing = localStorage.getItem(PENDING_REF_KEY) || '';
      } catch {
        existing = '';
      }
      if (existing) {
        setPendingRefCode(existing);
        return;
      }

      const ipRef = await claimPendingReferral();
      if (ipRef) {
        try {
          localStorage.setItem(PENDING_REF_KEY, ipRef);
        } catch {
          // Ignore
        }
        setPendingRefCode(ipRef);
        return;
      }

      if (Capacitor.isNativePlatform() && navigator.clipboard?.readText) {
        try {
          const clip = await navigator.clipboard.readText();
          const match = clip?.match(/PAYLINK-REF:(\d{4,10})/i);
          if (match?.[1]) {
            localStorage.setItem(PENDING_REF_KEY, match[1]);
            setPendingRefCode(match[1]);
          }
        } catch {
          // Clipboard read may be denied by OS
        }
      }
    };

    resolveDeferredRef();

    let urlListener = null;
    try {
      urlListener = CapApp.addListener('appUrlOpen', ({ url }) => {
        try {
          const parsed = new URL(url);
          const deepRef = (parsed.searchParams.get('ref') || '').replace(/\D/g, '');
          if (deepRef) {
            localStorage.setItem(PENDING_REF_KEY, deepRef);
            setPendingRefCode(deepRef);
            setShowInviteLanding(false);
          }
        } catch {
          // Ignore malformed deep link
        }
      });
    } catch {
      // Ignore outside Capacitor
    }

    return () => {
      if (urlListener && typeof urlListener.then === 'function') {
        urlListener.then((h) => h?.remove?.()).catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data?.session?.user) {
        syncUserFromSupabase(data.session.user);
      } else {
        setState((prev) => ({ ...prev, isAuthenticated: false, authLoading: false }));
      }
    });

    const { data: authSub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT') {
        setState((prev) => ({
          ...prev,
          isAuthenticated: false,
          authLoading: false,
          user: INITIAL_USER,
          transactions: [],
          withdrawalAccounts: [],
          team: [],
          referralSummary: EMPTY_REFERRAL_SUMMARY,
          usedPromoCodes: [],
        }));
      } else if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
        syncUserFromSupabase(session.user);
      }
    });

    return () => {
      mounted = false;
      authSub?.subscription?.unsubscribe?.();
    };
  }, [syncUserFromSupabase]);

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
  }, [showToast]);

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
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lang: state.lang,
          isAuthenticated: state.isAuthenticated,
          user: state.isAuthenticated ? state.user : null,
          transactions: state.isAuthenticated ? state.transactions.slice(0, 60) : [],
          withdrawalAccounts: state.isAuthenticated ? state.withdrawalAccounts : [],
          team: state.isAuthenticated ? state.team : [],
          referralSummary: state.isAuthenticated ? state.referralSummary : EMPTY_REFERRAL_SUMMARY,
          usedPromoCodes: state.isAuthenticated ? state.usedPromoCodes : [],
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    state.lang,
    state.isAuthenticated,
    state.user,
    state.transactions,
    state.withdrawalAccounts,
    state.team,
    state.referralSummary,
    state.usedPromoCodes,
  ]);

  const navigateTab = (tab) => {
    setSubPageState(null);
    setActiveTab(tab);
    if (tab !== 'home') {
      window.history.pushState({ tab, subPage: null }, '');
    }
    window.scrollTo(0, 0);
  };

  const openCheckout = async (pkg) => {
    const existing = getStoredLockedOrder();
    if (existing && existing.expiresAt > Date.now()) {
      if (existing.id === pkg.id) {
        setLockedOrder(existing);
        setCheckoutPkg(existing);
        setSubPage('buy-checkout');
        return true;
      }
      // Block taking a second task until the active locked order is completed or cancelled
      setLockedOrder(existing);
      showToast(
        state.lang === 'bn'
          ? 'আপনার একটি চলমান অর্ডার রয়েছে! নতুন অর্ডার নিতে আগে সেটি সম্পন্ন বা বাতিল করুন।'
          : 'You already have an active order! Complete or cancel it before taking a new one.',
        'error'
      );
      return false;
    }

    let depositMeta = null;
    if (state.user.authId) {
      try {
        depositMeta = await createBdpayDeposit({
          memberId: state.user.authId,
          pkg,
        });
      } catch (err) {
        showToast(err?.message || 'Could not create deposit request', 'error');
        return false;
      }
    }

    const locked = await lockOrderSnapshot(pkg, rotationConfig, depositMeta);
    setLockedOrder(locked);
    setCheckoutPkg(locked);
    setSubPage('buy-checkout');
    return true;
  };

  const completePendingSubmission = useCallback(
    async ({ depositId, pkg, trxId }) => {
      clearLockedOrder();
      setLockedOrder(null);
      setCheckoutPkg(null);

      // Immediately add pending row so History shows it right away
      const tempTx = {
        id: `BDP-${String(depositId || Date.now()).replace(/-/g, '').slice(0, 10).toUpperCase()}`,
        dbId: depositId,
        type: 'buy',
        method: pkg.method,
        amount: Number(pkg.amount || 0),
        bonus: Number(pkg.bonusAmount || 0),
        bonusRate: Number(pkg.bonusRate || 0),
        trxId,
        accountNumber: '',
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        transactions: [tempTx, ...prev.transactions.filter((t) => t.dbId !== depositId)],
      }));

      setHistoryFilter('buy');
      setSubPageState('history');
      window.scrollTo(0, 0);

      showToast(
        state.lang === 'bn'
          ? 'পেমেন্ট সাবমিট হয়েছে (পেন্ডিং)'
          : 'Payment submitted (Pending)'
      );
    },
    [showToast, state.lang]
  );

  const syncLockedOrderPatch = useCallback((patch) => {
    const updated = updateStoredLockedOrder(patch);
    if (updated) {
      setLockedOrder(updated);
      setCheckoutPkg(updated);
    }
  }, []);

  const completeBdpayDeposit = useCallback(
    async (pkg) => {
      const totalCredit = Number(((pkg?.amount || 0) + (pkg?.bonusAmount || 0)).toFixed(2));
      clearLockedOrder();
      setLockedOrder(null);
      setCheckoutPkg(null);
      setSubPageState(null);

      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user) {
        await syncUserFromSupabase(authData.user);
      }

      showToast(
        state.lang === 'bn'
          ? `অর্ডার সফল! ৳${totalCredit.toFixed(2)} ব্যালেন্সে যোগ হয়েছে`
          : `Order successful! ৳${totalCredit.toFixed(2)} added to balance`
      );
    },
    [showToast, state.lang, syncUserFromSupabase]
  );

  const resumeLockedOrder = () => {
    const existing = getStoredLockedOrder();
    if (!existing) {
      setLockedOrder(null);
      showToast(
        state.lang === 'bn'
          ? 'পূর্বের অর্ডারের সময় শেষ হয়ে গেছে'
          : 'Previous order lock has expired',
        'error'
      );
      return;
    }
    setLockedOrder(existing);
    setCheckoutPkg(existing);
    setSubPage('buy-checkout');
  };

  const cancelLockedOrder = async (reasonMsg) => {
    const textMsg = typeof reasonMsg === 'string' && reasonMsg.trim() ? reasonMsg : '';
    const existing = getStoredLockedOrder() || lockedOrder;
    // Block manual cancel once TrxID has already been submitted (only allow server/BD-PAY rejection via reasonMsg)
    if (existing?.trxSubmitted && !textMsg) {
      showToast(
        state.lang === 'bn'
          ? 'TrxID জমা হয়ে গেছে, এখন বাতিল করা যাবে না — যাচাই চলছে।'
          : 'TrxID already submitted; cannot cancel while verifying.',
        'error'
      );
      return;
    }
    if (existing?.depositId && !existing?.trxSubmitted) {
      await cancelBdpayDeposit(existing.depositId);
    }
    clearLockedOrder();
    setLockedOrder(null);
    setCheckoutPkg(null);
    setSubPageState(null);
    showToast(
      textMsg ||
        (state.lang === 'bn' ? 'অর্ডারটি বাতিল করা হয়েছে' : 'Order cancelled'),
      textMsg ? 'error' : 'success'
    );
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

  const persistProfilePatch = async (patch) => {
    if (!state.user.authId) return;
    await supabase
      .from('profiles')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', state.user.authId);
  };

  const placeBuyOrder = async ({ pkg, trxId }) => {
    const totalCredit = Number((pkg.amount + pkg.bonusAmount).toFixed(2));
    const refCode = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const cleanTrx = trxId.trim().toUpperCase();

    if (state.user.authId) {
      const { error } = await supabase.from('transactions').insert({
        ref_code: refCode,
        user_id: state.user.authId,
        type: 'buy',
        method: pkg.method,
        amount: pkg.amount,
        bonus: pkg.bonusAmount,
        bonus_rate: pkg.bonusRate,
        trx_id: cleanTrx,
        status: 'completed',
      });

      if (error) {
        showToast(error.message || 'Order failed', 'error');
        return false;
      }

      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user) {
        await syncUserFromSupabase(authData.user);
      }
    } else {
      const tx = {
        id: refCode,
        type: 'buy',
        method: pkg.method,
        amount: pkg.amount,
        bonus: pkg.bonusAmount,
        bonusRate: pkg.bonusRate,
        trxId: cleanTrx,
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
    }

    clearLockedOrder();
    setLockedOrder(null);
    setCheckoutPkg(null);
    showToast(
      state.lang === 'bn'
        ? `অর্ডার সফল! ৳${totalCredit.toFixed(2)} ব্যালেন্সে যোগ হয়েছে`
        : `Order successful! ৳${totalCredit.toFixed(2)} added to balance`
    );
    return true;
  };

  const submitWithdraw = async ({
    amount,
    method,
    accountNumber,
    autoWithdraw,
    isAuto = false,
  }) => {
    if (!accountNumber || String(accountNumber).replace(/\D/g, '').length < 11) {
      showToast(
        state.lang === 'bn'
          ? 'প্রথমে একটি সঠিক 11 সংখ্যার নাম্বার সেট করুন!'
          : 'Please select a valid 11-digit withdrawal number first!',
        'error'
      );
      return false;
    }

    if (amount > state.user.balance) {
      showToast(
        state.lang === 'bn'
          ? 'অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই! প্রথমে ব্যালেন্স কিনুন।'
          : 'Insufficient balance! Buy balance first.',
        'error'
      );
      return false;
    }

    const refCode = `WDR-${Math.floor(100000 + Math.random() * 900000)}`;
    const next24h = Date.now() + 24 * 60 * 60 * 1000;
    let savedStatus = 'pending';

    if (state.user.authId) {
      const { data: insertedTx, error } = await supabase
        .from('transactions')
        .insert({
          ref_code: refCode,
          user_id: state.user.authId,
          type: 'withdraw',
          method,
          amount,
          account_number: accountNumber,
          is_auto: isAuto,
          status: 'pending',
        })
        .select('status')
        .single();

      if (error) {
        const msg = String(error.message || '');
        const minMatch = msg.match(/MIN_WITHDRAW:(\d+(?:\.\d+)?)/);
        showToast(
          minMatch
            ? state.lang === 'bn'
              ? `সর্বনিম্ন উত্তোলন পরিমাণ ৳ ${minMatch[1]}`
              : `Minimum withdraw amount is ৳ ${minMatch[1]}`
            : msg.includes('LOCKED_24H')
            ? state.lang === 'bn'
              ? `${Math.max(1, Number(appSettings?.withdraw_unlock_hours ?? 24))} ঘন্টা পূর্ণ হলে উত্তোলন করতে পারবেন!`
              : 'You can withdraw once the 24-hour period is complete!'
            : msg.includes('Insufficient balance')
              ? state.lang === 'bn'
                ? 'অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই!'
                : 'Insufficient balance!'
              : msg || 'Withdraw failed',
          'error'
        );
        return false;
      }

      savedStatus = insertedTx?.status || 'pending';

      await persistProfilePatch({
        auto_withdraw: autoWithdraw,
        auto_withdraw_ends_at: autoWithdraw ? new Date(next24h).toISOString() : null,
        ...(autoWithdraw ? {} : { auto_withdraw_amount: null }),
      });

      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user) {
        await syncUserFromSupabase(authData.user);
      }
    } else {
      const tx = {
        id: refCode,
        type: 'withdraw',
        method,
        amount,
        accountNumber,
        isAuto,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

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
    }

    showToast(
      savedStatus === 'scheduled'
        ? state.lang === 'bn'
          ? `৳${amount} শিডিউল হয়েছে! 24 ঘন্টা পূর্ণ হলেই রিকোয়েস্ট অ্যাডমিন প্যানেলে যাবে।`
          : `৳${amount} scheduled! Request goes to Admin after 24 hours.`
        : state.lang === 'bn'
          ? `৳${amount} উত্তোলন রিকোয়েস্ট জমা হয়েছে!`
          : `Withdraw request for ৳${amount} submitted!`
    );
    return true;
  };

  const addWithdrawalAccount = async ({ method, accountNumber }) => {
    const clean = String(accountNumber || '').replace(/\D/g, '');
    if (clean.length !== 11 || !clean.startsWith('01')) {
      showToast(
        state.lang === 'bn'
          ? 'সঠিক 11 সংখ্যার মোবাইল নাম্বার দিন (01...)'
          : 'Enter a valid 11-digit mobile number (01...)',
        'error'
      );
      return false;
    }

    if (state.user.authId) {
      const { data, error } = await supabase.rpc('add_withdrawal_account', {
        p_method: method,
        p_account_number: clean,
      });

      if (error) {
        const msg = String(error.message || '');
        if (msg.includes('OWNED_BY_OTHER')) {
          showToast(
            state.lang === 'bn'
              ? 'এই নাম্বারটি আগেই অন্য একটি অ্যাকাউন্টে নিবন্ধিত আছে!'
              : 'This number is already registered on another account!',
            'error'
          );
        } else if (msg.includes('ALREADY_ACTIVE')) {
          showToast(
            state.lang === 'bn'
              ? 'এই নাম্বারটি আগেই আপনার অ্যাকাউন্টে সেট করা আছে!'
              : 'This number is already added to your account!',
            'error'
          );
        } else if (msg.includes('INVALID_NUMBER')) {
          showToast(
            state.lang === 'bn'
              ? 'সঠিক 11 সংখ্যার মোবাইল নাম্বার দিন (01...)'
              : 'Enter a valid 11-digit mobile number (01...)',
            'error'
          );
        } else {
          showToast(error.message || 'Failed to add number', 'error');
        }
        return false;
      }

      setState((prev) => ({
        ...prev,
        withdrawalAccounts: [
          data,
          ...prev.withdrawalAccounts.filter((w) => w.id !== data.id),
        ],
      }));
    } else {
      const exists = state.withdrawalAccounts.some(
        (w) => w.method === method && w.account_number === clean
      );
      if (exists) {
        showToast(
          state.lang === 'bn'
            ? 'এই নাম্বারটি আগেই সেট করা আছে!'
            : 'Number already added!',
          'error'
        );
        return false;
      }
      setState((prev) => ({
        ...prev,
        withdrawalAccounts: [
          {
            id: `local-${Date.now()}`,
            method,
            account_number: clean,
            created_at: new Date().toISOString(),
          },
          ...prev.withdrawalAccounts,
        ],
      }));
    }

    showToast(
      state.lang === 'bn'
        ? `${method} নাম্বার সফলভাবে সেট করা হয়েছে!`
        : `${method} number added successfully!`
    );
    return true;
  };

  const deleteWithdrawalAccount = async (accountId) => {
    if (state.user.authId && !String(accountId).startsWith('local-')) {
      const { error } = await supabase.rpc('remove_withdrawal_account', {
        p_account_id: accountId,
      });
      if (error) {
        const msg = String(error.message || '');
        if (msg.includes('HAS_ACTIVE_WITHDRAW')) {
          showToast(
            state.lang === 'bn'
              ? 'এই নাম্বারে চলমান উত্তোলন রিকোয়েস্ট রয়েছে, পেমেন্ট শেষ না হওয়া পর্যন্ত ডিলিট করা যাবে না!'
              : 'Cannot remove while a pending or scheduled withdrawal exists for this number!',
            'error'
          );
        } else {
          showToast(error.message || 'Delete failed', 'error');
        }
        return false;
      }
    }
    setState((prev) => ({
      ...prev,
      withdrawalAccounts: prev.withdrawalAccounts.filter((w) => w.id !== accountId),
    }));
    showToast(
      state.lang === 'bn' ? 'নাম্বারটি মুছে ফেলা হয়েছে' : 'Number removed'
    );
    return true;
  };

  const updateWalletNumbers = async ({ bkashNumber, nagadNumber }) => {
    const cleanBkash = bkashNumber.trim();
    const cleanNagad = nagadNumber.trim();

    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        bkashNumber: cleanBkash,
        nagadNumber: cleanNagad,
      },
    }));

    await persistProfilePatch({
      bkash_number: cleanBkash,
      nagad_number: cleanNagad,
    });

    showToast(
      state.lang === 'bn' ? 'উত্তোলনের নাম্বার আপডেট হয়েছে' : 'Withdrawal numbers updated'
    );
  };

  const toggleAutoWithdraw = async (enabled, preferredAmount = null) => {
    const next24h = enabled ? Date.now() + 24 * 60 * 60 * 1000 : null;
    const cleanAmt =
      enabled && preferredAmount != null && Number(preferredAmount) > 0
        ? Number(Number(preferredAmount).toFixed(2))
        : null;

    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        autoWithdraw: enabled,
        autoWithdrawAmount: cleanAmt,
        autoWithdrawEndsAt: next24h,
      },
    }));

    await persistProfilePatch({
      auto_withdraw: enabled,
      auto_withdraw_ends_at: next24h ? new Date(next24h).toISOString() : null,
      auto_withdraw_amount: cleanAmt,
    });
  };

  const claimDailyGift = async () => {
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

    const reward = Math.floor(10 + Math.random() * 41);
    const refCode = `GFT-${Math.floor(100000 + Math.random() * 900000)}`;
    const newBalance = Number((state.user.balance + reward).toFixed(2));
    const newTodayIncome = Number((state.user.todayIncome + reward).toFixed(2));
    const newTotalBonus = Number((state.user.totalBonus + reward).toFixed(2));
    const newStreak = state.user.dailyCheckinStreak + 1;

    const tx = {
      id: refCode,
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
        balance: newBalance,
        todayIncome: newTodayIncome,
        totalBonus: newTotalBonus,
        dailyCheckinStreak: newStreak,
        lastCheckinDate: todayStr,
      },
      transactions: [tx, ...prev.transactions],
    }));

    if (state.user.authId) {
      await Promise.all([
        supabase.from('transactions').insert({
          ref_code: refCode,
          user_id: state.user.authId,
          type: 'gift',
          method: 'DAILY_GIFT_BOX',
          amount: reward,
          status: 'completed',
        }),
        persistProfilePatch({
          balance: newBalance,
          today_income: newTodayIncome,
          total_bonus: newTotalBonus,
          daily_checkin_streak: newStreak,
          last_checkin_date: todayStr,
        }),
      ]);
    }

    showToast(
      state.lang === 'bn'
        ? `অভিনন্দন! গিফট বক্স থেকে ৳${reward} বোনাস পেয়েছেন`
        : `Congrats! You won ৳${reward} from the gift box`
    );
    return true;
  };

  const redeemPromoCode = async (code) => {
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

    const refCode = `PRM-${Math.floor(100000 + Math.random() * 900000)}`;
    const newBalance = Number((state.user.balance + reward).toFixed(2));
    const newTodayIncome = Number((state.user.todayIncome + reward).toFixed(2));
    const newTotalBonus = Number((state.user.totalBonus + reward).toFixed(2));

    const tx = {
      id: refCode,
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
        balance: newBalance,
        todayIncome: newTodayIncome,
        totalBonus: newTotalBonus,
      },
      usedPromoCodes: [...prev.usedPromoCodes, clean],
      transactions: [tx, ...prev.transactions],
    }));

    if (state.user.authId) {
      await Promise.all([
        supabase.from('used_promo_codes').insert({
          user_id: state.user.authId,
          code: clean,
          amount: reward,
        }),
        supabase.from('transactions').insert({
          ref_code: refCode,
          user_id: state.user.authId,
          type: 'gift',
          method: clean,
          amount: reward,
          status: 'completed',
        }),
        persistProfilePatch({
          balance: newBalance,
          today_income: newTodayIncome,
          total_bonus: newTotalBonus,
        }),
      ]);
    }

    showToast(
      state.lang === 'bn'
        ? `গিফট কোড সফল! ৳${reward} ব্যালেন্সে যোগ হয়েছে`
        : `Promo redeemed! ৳${reward} added`
    );
    return true;
  };

  const changePassword = async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      showToast(error.message || 'Password update failed', 'error');
      return false;
    }
    showToast(state.lang === 'bn' ? 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে' : 'Password updated!');
    return true;
  };

  const login = async ({ phone, password }) => {
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (cleanPhone.length < 11) {
      showToast(
        state.lang === 'bn' ? 'সঠিক 11 সংখ্যার মোবাইল নম্বর দিন' : 'Enter a valid 11-digit phone number',
        'error'
      );
      return false;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: phoneToAuthEmail(cleanPhone),
      password,
    });

    if (error) {
      const msg =
        error.message?.toLowerCase().includes('email not confirmed')
          ? state.lang === 'bn'
            ? 'ইমেইল কনফার্মেশন চালু আছে — Supabase Dashboard থেকে Confirm email বন্ধ করুন'
            : 'Email confirmation is enabled in Supabase Auth settings'
          : state.lang === 'bn'
            ? 'সঠিক পাসওয়ার্ড দিন'
            : 'Enter the correct password';
      showToast(msg, 'error');
      return false;
    }

    if (data?.user) {
      await syncUserFromSupabase(data.user);
    }
    setActiveTab('home');
    setSubPageState(null);
    showToast(state.lang === 'bn' ? 'সফলভাবে লগইন হয়েছে!' : 'Logged in successfully!');
    return true;
  };

  const register = async ({ name, phone, password, refCode }) => {
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (cleanPhone.length < 11) {
      showToast(
        state.lang === 'bn' ? 'সঠিক 11 সংখ্যার মোবাইল নম্বর দিন' : 'Enter a valid 11-digit phone number',
        'error'
      );
      return false;
    }
    if (!password || password.length < 6) {
      showToast(
        state.lang === 'bn' ? 'পাসওয়ার্ড কমপক্ষে 6 অক্ষরের দিন' : 'Password must be at least 6 characters',
        'error'
      );
      return false;
    }

    const cleanName = (name || '').trim() || `ইউজার ${cleanPhone.slice(-4)}`;
    const cleanRef = (refCode || '').trim();
    const deviceId = await getDeviceId();

    if (deviceId) {
      const { data: devCheck } = await supabase.rpc('check_device_registration_allowed', {
        p_device_id: deviceId,
      });
      if (devCheck && devCheck.allowed === false) {
        showToast(
          state.lang === 'bn'
            ? 'এই ডিভাইসে ইতিমধ্যে একটি অ্যাকাউন্ট খোলা আছে'
            : 'An account is already registered on this device',
          'error'
        );
        return false;
      }
    }

    const { data, error } = await supabase.auth.signUp({
      email: phoneToAuthEmail(cleanPhone),
      password,
      options: {
        data: {
          full_name: cleanName,
          phone: cleanPhone,
          referred_by: cleanRef || null,
          device_id: deviceId || null,
        },
      },
    });

    if (error) {
      const msg = String(error.message || '');
      const alreadyExists = msg.toLowerCase().includes('already registered');
      const deviceLocked = msg.includes('DEVICE_ALREADY_REGISTERED');
      showToast(
        deviceLocked
          ? state.lang === 'bn'
            ? 'এই ডিভাইসে ইতিমধ্যে একটি অ্যাকাউন্ট খোলা আছে'
            : 'An account is already registered on this device'
          : alreadyExists
            ? state.lang === 'bn'
              ? 'এই ফোন নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা আছে — লগইন করুন'
              : 'Account already exists — please sign in'
            : msg || 'Registration failed',
        'error'
      );
      return false;
    }

    if (!data?.session) {
      showToast(
        state.lang === 'bn'
          ? 'অ্যাকাউন্ট তৈরি হয়েছে! সরাসরি লগইনের জন্য Supabase-এ Confirm email বন্ধ করুন।'
          : 'Account created! Disable Confirm email in Supabase Auth for instant login.',
        'error'
      );
      return false;
    }

    const mapped = await syncUserFromSupabase(data.user);
    try {
      localStorage.removeItem(PENDING_REF_KEY);
    } catch {
      // Ignore
    }
    setPendingRefCode('');
    setShowInviteLanding(false);
    setActiveTab('home');
    setSubPageState(null);
    showToast(
      state.lang === 'bn'
        ? `অ্যাকাউন্ট তৈরি সফল! আপনার আইডি: ${mapped?.id || ''}`
        : `Account created! Your ID: ${mapped?.id || ''}`
    );
    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setSubPageState(null);
    showToast(state.lang === 'bn' ? 'লগ আউট সম্পন্ন হয়েছে' : 'Logged out');
  };

  const refreshData = async () => {
    const { data } = await supabase.auth.getUser();
    if (data?.user) {
      await syncUserFromSupabase(data.user);
    }
    showToast(
      state.lang === 'bn' ? 'ড্যাশবোর্ড তথ্য আপডেট করা হয়েছে' : 'Dashboard refreshed'
    );
  };

  const continueToWebRegister = () => {
    setShowInviteLanding(false);
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        activeTab,
        subPage,
        checkoutPkg,
        onlineWallets,
        setWalletOnline,
        rotationConfig,
        appSettings,
        lockedOrder,
        syncLockedOrderPatch,
        completePendingSubmission,
        completeBdpayDeposit,
        resumeLockedOrder,
        cancelLockedOrder,
        historyFilter,
        hideBalance,
        toast,
        pendingRefCode,
        showInviteLanding,
        continueToWebRegister,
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
        addWithdrawalAccount,
        deleteWithdrawalAccount,
        updateWalletNumbers,
        toggleAutoWithdraw,
        claimDailyGift,
        redeemPromoCode,
        changePassword,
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
