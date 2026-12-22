import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity,
  ArrowLeft,
  Ban,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Edit3,
  ExternalLink,
  History,
  Home,
  KeyRound,
  LockOpen,
  LogOut,
  MoreHorizontal,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { phoneToAuthEmail, supabase } from '../lib/supabase';
import { DEFAULT_ROTATION_CONFIG } from '../services/orderService';

const BOTTOM_TABS = [
  { key: 'overview', label: 'হোম', icon: Home },
  { key: 'users', label: 'ইউজার', icon: Users },
  { key: 'wallets', label: 'নাম্বার', icon: Smartphone },
  { key: 'more', label: 'আরও', icon: MoreHorizontal },
];

const PAGE_TITLES = {
  overview: 'PayLink Admin',
  users: 'ইউজার ম্যানেজমেন্ট',
  wallets: 'সেট করা নাম্বার',
  more: 'আরও মেনু',
  referrals: 'রেফারেল ও টিম',
  approvals: 'ডিপোজিট / উত্তোলন',
  settings: 'সাইট ও অ্যাপ সেটিংস',
  logs: 'অডিট লগ',
};

const SUB_PAGES = new Set(['referrals', 'approvals', 'settings', 'logs']);

function fmtMoney(v) {
  const n = Number(v || 0);
  return `৳ ${n.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtDate(iso) {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso);
  }
}

function AdminLoginScreen({ onAuthenticated, authError }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(authError || '');

  useEffect(() => {
    if (authError) setErr(authError);
  }, [authError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    const raw = identifier.trim();
    if (!raw || !password) {
      setErr('ফোন নাম্বার / ইমেইল এবং পাসওয়ার্ড দিন');
      return;
    }
    setLoading(true);
    try {
      const email = raw.includes('@') ? raw : phoneToAuthEmail(raw);
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setErr('লগইন ব্যর্থ হয়েছে — সঠিক অ্যাডমিন তথ্য দিন');
        setLoading(false);
        return;
      }
      await onAuthenticated();
    } catch (ex) {
      setErr(ex?.message || 'লগইন ত্রুটি হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#E5ECE8] flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-gradient-to-b from-[#F0FDF4] via-white to-[#F7F9F8] shadow-[0_18px_50px_rgba(15,23,42,0.12)] flex flex-col justify-center p-5">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex flex-col items-center text-center mb-5">
            <div className="w-15 h-15 rounded-2xl overflow-hidden border border-emerald-100 shadow-xs mb-3">
              <img src="./paylink-logo.jpg" alt="PayLink" className="w-full h-full object-cover" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[#059669] text-[11px] font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>PayLink Admin Panel</span>
            </div>
            <h1 className="text-lg font-extrabold text-slate-900">অ্যাডমিন লগইন</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              শুধুমাত্র অনুমোদিত অ্যাডমিন অ্যাকাউন্ট দিয়ে প্রবেশ করুন
            </p>
          </div>

          {err && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {err}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                ফোন নাম্বার বা ইমেইল
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="017XXXXXXXX অথবা admin@paylink.site"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                পাসওয়ার্ড
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{loading ? 'যাচাই হচ্ছে...' : 'লগইন করুন'}</span>
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <a href="/" className="text-[#059669] font-semibold hover:underline">
              ← মূল সাইট
            </a>
            <span>Secure RPC Protected</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminPanel() {
  const [checking, setChecking] = useState(true);
  const [adminInfo, setAdminInfo] = useState(null);
  const [authError, setAuthError] = useState('');
  const [devPreview, setDevPreview] = useState(Boolean(import.meta.env.DEV));
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(false);

  // Real data states (strictly zero fake data)
  const [overview, setOverview] = useState(null);
  const [dwStats, setDwStats] = useState(null);
  const [dwList, setDwList] = useState([]);
  const [dwTypeFilter, setDwTypeFilter] = useState('all'); // 'all' | 'deposit' | 'withdraw'
  const [dwStatusFilter, setDwStatusFilter] = useState('all'); // 'all' | 'approved' | 'pending' | 'rejected'
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all'); // 'all' | 'active' | 'banned'
  const [wallets, setWallets] = useState([]);
  const [walletSearch, setWalletSearch] = useState('');
  const [walletFilter, setWalletFilter] = useState('all'); // 'all' | 'active' | 'deleted'
  const [packages, setPackages] = useState([]);
  const [pkgFilter, setPkgFilter] = useState('ALL'); // 'ALL' | 'BKASH' | 'NAGAD'
  const [referrals, setReferrals] = useState([]);
  const [pendingRefs, setPendingRefs] = useState([]);
  const [settings, setSettings] = useState({});
  const [logs, setLogs] = useState([]);

  // Bottom sheets & inline forms
  const [pkgModal, setPkgModal] = useState(null);
  const [bulkMethod, setBulkMethod] = useState('BKASH');
  const [bulkNumber, setBulkNumber] = useState('');
  const [balanceModal, setBalanceModal] = useState(null);
  const [balanceDelta, setBalanceDelta] = useState('');
  const [balanceReason, setBalanceReason] = useState('');

  const notify = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ message, type, id });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 2800);
  }, []);

  const verifyAdmin = useCallback(async () => {
    setChecking(true);
    setAuthError('');
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session?.user) {
        setAdminInfo(null);
        setChecking(false);
        return;
      }
      const { data, error } = await supabase.rpc('admin_check_me');
      if (error) {
        setAuthError(error.message || 'অ্যাডমিন যাচাই ব্যর্থ হয়েছে');
        setAdminInfo(null);
        setChecking(false);
        return;
      }
      if (!data?.is_admin) {
        setAuthError('এই অ্যাকাউন্টটিতে অ্যাডমিন অনুমতি নেই। admin_users টেবিলে আপনার user_id যোগ করুন।');
        setAdminInfo(null);
        setChecking(false);
        return;
      }
      setAdminInfo(data);
    } catch (ex) {
      setAuthError(ex?.message || 'অ্যাডমিন যাচাই ত্রুটি');
      setAdminInfo(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    verifyAdmin();
  }, [verifyAdmin]);

  const loadOverview = useCallback(async () => {
    const [ovRes, logRes] = await Promise.all([
      supabase.rpc('admin_get_overview'),
      supabase.rpc('admin_list_logs', { p_limit: 5 }),
    ]);
    if (!ovRes.error) setOverview(ovRes.data);
    if (!logRes.error) setLogs(Array.isArray(logRes.data) ? logRes.data : []);
  }, []);

  const loadUsers = useCallback(
    async (q = '') => {
      const { data, error } = await supabase.rpc('admin_list_users', { p_search: q, p_limit: 150 });
      if (error) notify(error.message, 'error');
      else setUsers(Array.isArray(data) ? data : []);
    },
    [notify]
  );

  const loadWallets = useCallback(
    async (q = '', st = 'all') => {
      const { data, error } = await supabase.rpc('admin_list_withdrawal_accounts', {
        p_search: q,
        p_status: st,
      });
      if (error) notify(error.message, 'error');
      else setWallets(Array.isArray(data) ? data : []);
    },
    [notify]
  );

  const loadPackages = useCallback(async () => {
    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('amount', { ascending: true });
    if (error) notify(error.message, 'error');
    else setPackages(Array.isArray(data) ? data : []);
  }, [notify]);

  const loadReferrals = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_list_referrals', { p_limit: 150 });
    if (error) notify(error.message, 'error');
    else {
      setReferrals(Array.isArray(data?.referrals) ? data.referrals : []);
      setPendingRefs(Array.isArray(data?.pending_referrals) ? data.pending_referrals : []);
    }
  }, [notify]);

  const loadSettings = useCallback(async () => {
    const { data, error } = await supabase
      .from('app_settings')
      .select('settings')
      .eq('id', 1)
      .maybeSingle();
    if (error) notify(error.message, 'error');
    else setSettings(data?.settings || {});
  }, [notify]);

  const loadDwStats = useCallback(
    async (tFilter = dwTypeFilter, sFilter = dwStatusFilter) => {
      const [statsRes, listRes] = await Promise.all([
        supabase.rpc('admin_get_dw_stats'),
        supabase.rpc('admin_list_dw', {
          p_type: tFilter,
          p_status: sFilter,
          p_limit: 100,
        }),
      ]);
      if (statsRes.error) notify(statsRes.error.message, 'error');
      else setDwStats(statsRes.data || null);
      if (listRes.error) notify(listRes.error.message, 'error');
      else setDwList(Array.isArray(listRes.data) ? listRes.data : []);
    },
    [notify, dwTypeFilter, dwStatusFilter]
  );

  const loadLogs = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_list_logs', { p_limit: 150 });
    if (error) notify(error.message, 'error');
    else setLogs(Array.isArray(data) ? data : []);
  }, [notify]);

  const refreshActiveTab = useCallback(async () => {
    if (!adminInfo) return;
    setBusy(true);
    try {
      if (activeTab === 'overview') await loadOverview();
      else if (activeTab === 'users') await loadUsers(userSearch);
      else if (activeTab === 'wallets') await loadWallets(walletSearch, walletFilter);
      else if (activeTab === 'packages') await Promise.all([loadPackages(), loadSettings()]);
      else if (activeTab === 'referrals') await Promise.all([loadReferrals(), loadSettings()]);
      else if (activeTab === 'approvals') await loadDwStats();
      else if (activeTab === 'settings') await loadSettings();
      else if (activeTab === 'logs') await loadLogs();
    } finally {
      setBusy(false);
    }
  }, [
    adminInfo,
    activeTab,
    loadOverview,
    loadUsers,
    loadWallets,
    loadPackages,
    loadReferrals,
    loadSettings,
    loadDwStats,
    loadLogs,
    userSearch,
    walletSearch,
    walletFilter,
  ]);

  useEffect(() => {
    if (adminInfo) refreshActiveTab();
  }, [adminInfo, activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAdminInfo(null);
  };

  const handleToggleBan = async (u) => {
    const nextBan = !u.is_banned;
    const reason = nextBan
      ? window.prompt('ব্লক করার কারণ লিখুন (ঐচ্ছিক):', '') || 'Admin action'
      : '';
    if (nextBan && reason === null) return;
    const { error } = await supabase.rpc('admin_toggle_ban', {
      p_user_id: u.id,
      p_banned: nextBan,
      p_reason: reason,
    });
    if (error) notify(error.message, 'error');
    else {
      notify(nextBan ? 'ইউজার ব্লক করা হয়েছে' : 'ইউজার আনব্লক করা হয়েছে');
      loadUsers(userSearch);
    }
  };

  const handleAdjustBalance = async (e) => {
    e.preventDefault();
    const delta = Number(balanceDelta);
    if (!balanceModal || !Number.isFinite(delta) || delta === 0) {
      notify('সঠিক পরিমাণ লিখুন (যেমন: 100 বা -50)', 'error');
      return;
    }
    const { error } = await supabase.rpc('admin_adjust_balance', {
      p_user_id: balanceModal.id,
      p_delta: delta,
      p_reason: balanceReason || 'Manual admin adjustment',
    });
    if (error) notify(error.message, 'error');
    else {
      notify('ব্যালেন্স আপডেট হয়েছে');
      setBalanceModal(null);
      setBalanceDelta('');
      setBalanceReason('');
      loadUsers(userSearch);
    }
  };

  const handleRestoreWallet = async (w) => {
    const { error } = await supabase.rpc('admin_restore_withdrawal_account', {
      p_account_id: w.id,
    });
    if (error) notify(error.message, 'error');
    else {
      notify('নাম্বারটি পুনরায় চালু হয়েছে');
      loadWallets(walletSearch, walletFilter);
    }
  };

  const handleUnlockWallet = async (w) => {
    if (!window.confirm(`${w.method} ${w.account_number} স্থায়ীভাবে আনলক করবেন?`)) return;
    const { error } = await supabase.rpc('admin_unlock_withdrawal_account', {
      p_account_id: w.id,
      p_reason: 'Admin unlock',
    });
    if (error) notify(error.message, 'error');
    else {
      notify('নাম্বারটি আনলক হয়েছে');
      loadWallets(walletSearch, walletFilter);
    }
  };

  const handleTogglePackageActive = async (p) => {
    if (!adminInfo) {
      notify('পরিবর্তন করতে অ্যাডমিন লগইন করুন', 'error');
      return;
    }
    const { error } = await supabase.rpc('admin_upsert_package', {
      p_id: p.id,
      p_amount: Number(p.amount),
      p_method: p.method,
      p_bonus_rate: Number(p.bonus_rate),
      p_bonus_amount: Number(p.bonus_amount),
      p_send_money_number: p.send_money_number,
      p_is_active: !p.is_active,
      p_sort_order: Number(p.sort_order || 100),
    });
    if (error) notify(error.message, 'error');
    else {
      notify(!p.is_active ? 'প্যাকেজ চালু হয়েছে' : 'প্যাকেজ বন্ধ হয়েছে');
      loadPackages();
    }
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    if (!pkgModal) return;
    const { error } = await supabase.rpc('admin_upsert_package', {
      p_id: pkgModal.id || '',
      p_amount: Number(pkgModal.amount || 0),
      p_method: pkgModal.method || 'BKASH',
      p_bonus_rate: Number(pkgModal.bonus_rate || 0),
      p_bonus_amount: Number(pkgModal.bonus_amount || 0),
      p_send_money_number: pkgModal.send_money_number || '',
      p_is_active: Boolean(pkgModal.is_active),
      p_sort_order: Number(pkgModal.sort_order || 100),
    });
    if (error) notify(error.message, 'error');
    else {
      notify('প্যাকেজ সংরক্ষণ হয়েছে');
      setPkgModal(null);
      loadPackages();
    }
  };

  const handleDeletePackage = async (id) => {
    if (!window.confirm('এই প্যাকেজটি মুছে ফেলবেন?')) return;
    const { error } = await supabase.rpc('admin_delete_package', { p_id: id });
    if (error) notify(error.message, 'error');
    else {
      notify('প্যাকেজ মুছে ফেলা হয়েছে');
      loadPackages();
    }
  };

  const handleBulkNumberUpdate = async (e) => {
    e.preventDefault();
    if (!bulkNumber.trim()) {
      notify('নতুন Send Money নাম্বার দিন', 'error');
      return;
    }
    const { data, error } = await supabase.rpc('admin_bulk_update_send_money_number', {
      p_method: bulkMethod,
      p_number: bulkNumber.trim(),
    });
    if (error) notify(error.message, 'error');
    else {
      notify(`${bulkMethod}-এর ${data}টি প্যাকেজে নাম্বার আপডেট হয়েছে`);
      setBulkNumber('');
      loadPackages();
    }
  };

  const handleSaveSettings = async (patch) => {
    setBusy(true);
    const { data, error } = await supabase.rpc('admin_update_settings', {
      p_patch: patch || settings,
    });
    setBusy(false);
    if (error) notify(error.message, 'error');
    else {
      setSettings(data || settings);
      notify('সেটিংস সেভ হয়েছে');
    }
  };

  if (checking && !devPreview) {
    return (
      <div className="min-h-screen w-full bg-[#E5ECE8] flex justify-center">
        <div className="w-full max-w-[430px] min-h-screen bg-[#F7F9F8] flex flex-col items-center justify-center gap-3">
          <div className="w-7 h-7 border-2 border-[#059669] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium text-slate-500">অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  if (!adminInfo && !devPreview) {
    return <AdminLoginScreen onAuthenticated={verifyAdmin} authError={authError} />;
  }

  const isPreviewMode = Boolean(import.meta.env.DEV && !adminInfo && devPreview);
  const isSubPage = SUB_PAGES.has(activeTab);
  const navActiveKey = isSubPage ? 'more' : activeTab;

  const visibleUsers = users.filter((u) => {
    if (userFilter === 'active') return !u.is_banned;
    if (userFilter === 'banned') return Boolean(u.is_banned);
    return true;
  });

  const visiblePackages = packages.filter((p) =>
    pkgFilter === 'ALL' ? true : p.method === pkgFilter
  );

  return (
    <div className="min-h-screen w-full bg-[#E5ECE8] flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-[#F7F9F8] shadow-[0_18px_50px_rgba(15,23,42,0.12)] relative overflow-x-hidden flex flex-col">
        {/* Toast */}
        {toast && (
          <div className="fixed top-[66px] left-1/2 -translate-x-1/2 z-[140] w-[calc(100%-32px)] max-w-[390px] pointer-events-none">
            <div
              className={`paylink-toast-enter px-4 py-2.5 rounded-2xl shadow-lg text-xs font-bold text-white text-center ${
                toast.type === 'error' ? 'bg-rose-600/95' : 'bg-[#059669]/95'
              }`}
            >
              {toast.message}
            </div>
          </div>
        )}

        {/* Top Header (56px App Style) */}
        <header className="sticky top-0 z-30 h-[56px] bg-white/95 backdrop-blur-sm border-b border-slate-100 px-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            {isSubPage ? (
              <button
                type="button"
                onClick={() => setActiveTab('more')}
                className="w-9 h-9 rounded-full bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Back"
              >
                <ArrowLeft className="w-4 h-4 stroke-[2.4]" />
              </button>
            ) : (
              <img
                src="./paylink-logo.jpg"
                alt="PayLink"
                className="w-8 h-8 rounded-xl object-cover shrink-0 border border-emerald-100"
              />
            )}
            <div className="min-w-0">
              <h1 className="text-[15px] font-extrabold text-slate-900 truncate leading-tight">
                {PAGE_TITLES[activeTab]}
              </h1>
              {!isSubPage && (
                <div className="text-[10px] font-semibold text-[#059669] leading-none mt-0.5 uppercase">
                  {adminInfo?.role || 'admin ui'}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={refreshActiveTab}
            className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200/80 text-slate-600 hover:bg-emerald-50 hover:text-[#059669] flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin text-[#059669]' : ''}`} />
          </button>
        </header>

        {/* Body */}
        <main className="flex-1 px-3.5 pt-3.5 pb-24 space-y-3.5">
          {isPreviewMode && (
            <div className="px-3 py-2 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-800 text-[11px] font-semibold flex items-center justify-between gap-2">
              <span className="truncate">রিয়েল ডেটা দেখতে লগইন করুন (ফেক ডেটা নেই)</span>
              <button
                type="button"
                onClick={() => setDevPreview(false)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-amber-200/70 text-amber-900 text-[10px] font-bold cursor-pointer"
              >
                লগইন
              </button>
            </div>
          )}

          {/* TAB 1: HOME (DASHBOARD) */}
          {activeTab === 'overview' && (
            <div key="overview" className="paylink-page-enter space-y-3.5">
              {/* Hero Summary Card */}
              <div className="paylink-hero-gradient rounded-[22px] p-4.5 text-white">
                <div className="flex items-center justify-between relative z-10">
                  <span className="text-xs font-semibold text-white/85">প্ল্যাটফর্ম সারসংক্ষেপ</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/18 border border-white/25 text-[10px] font-bold">
                    Live
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 relative z-10">
                  <div>
                    <div className="text-[10px] text-white/80">মোট ইউজার</div>
                    <div className="text-2xl font-extrabold tabular-nums leading-tight mt-0.5">
                      {overview?.total_users ?? 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/80">আজ নতুন</div>
                    <div className="text-2xl font-extrabold tabular-nums leading-tight mt-0.5">
                      {overview?.today_users ?? 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/80">সক্রিয় নাম্বার</div>
                    <div className="text-2xl font-extrabold tabular-nums leading-tight mt-0.5">
                      {overview?.active_wallets ?? 0}
                    </div>
                  </div>
                </div>
              </div>

              {/* 2x2 KPI Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'ব্লকড ইউজার', val: overview?.banned_users ?? 0, color: 'text-rose-600' },
                  { label: 'সক্রিয় প্যাকেজ', val: overview?.active_packages ?? 0, color: 'text-[#059669]' },
                  { label: 'মোট রেফারেল', val: overview?.total_referrals ?? 0, color: 'text-indigo-600' },
                  { label: 'রেফার কমিশন', val: fmtMoney(overview?.total_ref_commission), color: 'text-[#059669]' },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs"
                  >
                    <div className="text-[11px] font-semibold text-slate-500">{kpi.label}</div>
                    <div className={`text-lg font-extrabold mt-0.5 tabular-nums ${kpi.color}`}>
                      {kpi.val}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs">
                <h2 className="text-xs font-extrabold text-slate-900 mb-2.5">কুইক অ্যাকশন</h2>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="py-2.5 px-3 rounded-xl bg-emerald-50 text-[#059669] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>সাইট সেটিংস</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('approvals')}
                    className="py-2.5 px-3 rounded-xl bg-amber-50 text-amber-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>অ্যাপ্রুভাল</span>
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xs font-extrabold text-slate-900">সাম্প্রতিক অ্যাক্টিভিটি</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('logs')}
                    className="text-[11px] font-bold text-[#059669] cursor-pointer"
                  >
                    সব দেখুন
                  </button>
                </div>
                {logs.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400">কোনো অ্যাক্টিভিটি লগ নেই</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {logs.slice(0, 5).map((l) => (
                      <div key={l.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-800 truncate">{l.action}</span>
                        <span className="text-[10px] text-slate-400 shrink-0">{fmtDate(l.created_at)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: USERS */}
          {activeTab === 'users' && (
            <div key="users" className="paylink-page-enter space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadUsers(userSearch);
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="ID বা ফোন নাম্বার..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#059669]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#059669] text-white text-xs font-bold cursor-pointer"
                >
                  খুঁজুন
                </button>
              </form>

              <div className="flex items-center gap-1.5">
                {[
                  { key: 'all', label: 'সকল' },
                  { key: 'active', label: 'সক্রিয়' },
                  { key: 'banned', label: 'ব্লকড' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setUserFilter(f.key)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                      userFilter === f.key
                        ? 'bg-[#059669] text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {visibleUsers.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-xs text-slate-400">
                  কোনো ইউজার পাওয়া যায়নি
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleUsers.map((u) => (
                    <div
                      key={u.id}
                      className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-emerald-50 text-[#059669] font-extrabold text-xs flex items-center justify-center shrink-0">
                            #{String(u.display_id || '?').slice(-3)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-extrabold text-slate-900">ID {u.display_id}</span>
                              <span
                                className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                                  u.is_banned
                                    ? 'bg-rose-50 text-rose-700'
                                    : 'bg-emerald-50 text-[#059669]'
                                }`}
                              >
                                {u.is_banned ? 'ব্লকড' : 'সক্রিয়'}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 tabular-nums truncate">
                              {u.phone || '-'}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-sm font-extrabold text-[#059669] tabular-nums">
                            {fmtMoney(u.balance)}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {u.wallet_count || 0} নাম্বার • {u.referral_count || 0} টিম
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setBalanceModal(u);
                            setBalanceDelta('');
                            setBalanceReason('');
                          }}
                          className="py-2 rounded-xl bg-emerald-50 text-[#059669] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Wallet className="w-3.5 h-3.5" />
                          <span>ব্যালেন্স</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleBan(u)}
                          className={`py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1 cursor-pointer ${
                            u.is_banned
                              ? 'bg-sky-50 text-sky-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>{u.is_banned ? 'আনব্লক' : 'ব্লক'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PACKAGES */}
          {activeTab === 'packages' && (
            <div key="packages" className="paylink-page-enter space-y-3">
              {/* Dynamic Task Rotation Config Card */}
              <div className="bg-white rounded-2xl border border-emerald-200/80 p-3.5 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold text-slate-900">
                    লাইভ টাস্ক রোটেশন (100 - 10,000)
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] text-[10px] font-bold">
                    Auto
                  </span>
                </div>
                {(() => {
                  const rot = { ...DEFAULT_ROTATION_CONFIG, ...(settings.task_rotation_config || {}) };
                  const setRot = (patch) =>
                    setSettings((s) => ({
                      ...s,
                      task_rotation_config: { ...rot, ...patch },
                    }));
                  return (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                            রিফ্রেশ সময় (সেকেন্ড)
                          </label>
                          <input
                            type="number"
                            value={rot.refresh_seconds}
                            onChange={(e) => setRot({ refresh_seconds: Number(e.target.value) })}
                            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                            অর্ডার লক (মিনিট)
                          </label>
                          <input
                            type="number"
                            value={rot.lock_minutes}
                            onChange={(e) => setRot({ lock_minutes: Number(e.target.value) })}
                            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                            ফাঁকা দেখাবে (প্রতি মিনিটে)
                          </label>
                          <input
                            type="number"
                            value={rot.empty_every_minutes}
                            onChange={(e) => setRot({ empty_every_minutes: Number(e.target.value) })}
                            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                            ফাঁকা স্থায়িত্ব (সেকেন্ড)
                          </label>
                          <input
                            type="number"
                            value={rot.empty_duration_seconds}
                            onChange={(e) => setRot({ empty_duration_seconds: Number(e.target.value) })}
                            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                            BKASH নাম্বার (API-র আগে)
                          </label>
                          <input
                            type="text"
                            value={rot.bkash_number}
                            onChange={(e) => setRot({ bkash_number: e.target.value })}
                            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                            NAGAD নাম্বার (API-র আগে)
                          </label>
                          <input
                            type="text"
                            value={rot.nagad_number}
                            onChange={(e) => setRot({ nagad_number: e.target.value })}
                            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSaveSettings({ task_rotation_config: rot })}
                        className="w-full py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>রোটেশন সেটিংস সেভ করুন</span>
                      </button>
                    </>
                  );
                })()}
              </div>

              {/* Bulk Send Money Number Card */}
              <form
                onSubmit={handleBulkNumberUpdate}
                className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs space-y-2.5"
              >
                <div className="text-xs font-extrabold text-slate-900">
                  এক ক্লিকে Send Money নাম্বার বদলান
                </div>
                <div className="flex gap-2">
                  <select
                    value={bulkMethod}
                    onChange={(e) => setBulkMethod(e.target.value)}
                    className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50"
                  >
                    <option value="BKASH">BKASH</option>
                    <option value="NAGAD">NAGAD</option>
                  </select>
                  <input
                    type="text"
                    value={bulkNumber}
                    onChange={(e) => setBulkNumber(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  সব {bulkMethod} প্যাকেজে আপডেট করুন
                </button>
              </form>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5">
                {['ALL', 'BKASH', 'NAGAD'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPkgFilter(m)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                      pkgFilter === m
                        ? m === 'BKASH'
                          ? 'bg-[#E2136E] text-white'
                          : m === 'NAGAD'
                            ? 'bg-[#F15A24] text-white'
                            : 'bg-[#059669] text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {m === 'ALL' ? 'সকল' : m}
                  </button>
                ))}
              </div>

              {visiblePackages.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-xs text-slate-400">
                  কোনো প্যাকেজ পাওয়া যায়নি
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visiblePackages.map((p) => (
                    <div
                      key={p.id}
                      className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.method === 'BKASH'
                                ? 'bg-pink-50 text-[#E2136E]'
                                : 'bg-orange-50 text-[#F15A24]'
                            }`}
                          >
                            {p.method}
                          </span>
                          <span className="text-base font-extrabold tabular-nums text-slate-900">
                            {fmtMoney(p.amount)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTogglePackageActive(p)}
                          className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                            p.is_active ? 'bg-[#059669]' : 'bg-slate-300'
                          }`}
                          aria-label="Toggle active"
                        >
                          <div
                            className={`w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                              p.is_active ? 'translate-x-4.5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 bg-slate-50 rounded-xl p-2.5 text-xs">
                        <div>
                          <div className="text-[10px] text-slate-400">কমিশন/লাভ</div>
                          <div className="font-bold text-[#059669] tabular-nums">
                            {fmtMoney(p.bonus_amount)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">কমিশন/%</div>
                          <div className="font-bold text-slate-800 tabular-nums">
                            {Number(p.bonus_rate).toFixed(2)}%
                          </div>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-500 tabular-nums">
                        Send Money: <strong className="text-slate-800">{p.send_money_number}</strong>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setPkgModal({ ...p })}
                          className="py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>এডিট</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePackage(p.id)}
                          className="py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>ডিলিট</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Floating Add Package Button */}
              <button
                type="button"
                onClick={() =>
                  setPkgModal({
                    id: '',
                    amount: 500,
                    method: 'BKASH',
                    bonus_rate: 3.25,
                    bonus_amount: 16.25,
                    send_money_number: '',
                    is_active: true,
                    sort_order: packages.length * 10 + 10,
                  })
                }
                className="fixed bottom-[82px] right-4 lg:right-[calc(50%-200px)] z-30 w-12 h-12 rounded-full bg-[#059669] hover:bg-[#047857] text-white shadow-lg shadow-emerald-600/30 flex items-center justify-center cursor-pointer"
                aria-label="Add Package"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>
          )}

          {/* TAB 4: WALLETS & LOCKS */}
          {activeTab === 'wallets' && (
            <div key="wallets" className="paylink-page-enter space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadWallets(walletSearch, walletFilter);
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={walletSearch}
                    onChange={(e) => setWalletSearch(e.target.value)}
                    placeholder="নাম্বার বা ইউজার ID..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#059669]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#059669] text-white text-xs font-bold cursor-pointer"
                >
                  খুঁজুন
                </button>
              </form>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  { key: 'all', label: 'সকল' },
                  { key: 'active', label: 'সক্রিয়' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => {
                      setWalletFilter(f.key);
                      if (adminInfo) loadWallets(walletSearch, f.key);
                    }}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                      walletFilter === f.key
                        ? 'bg-[#059669] text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {wallets.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-xs text-slate-400">
                  কোনো নাম্বার পাওয়া যায়নি
                </div>
              ) : (
                <div className="space-y-2.5">
                  {wallets.map((w) => (
                    <div
                      key={w.id}
                      className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                w.method === 'BKASH'
                                  ? 'bg-pink-50 text-[#E2136E]'
                                  : 'bg-orange-50 text-[#F15A24]'
                              }`}
                            >
                              {w.method}
                            </span>
                            <span className="text-sm font-extrabold tabular-nums text-slate-900">
                              {w.account_number}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-1">
                            ID #{w.user_display_id || '-'} • {w.user_phone || ''}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            w.is_active
                              ? 'bg-emerald-50 text-[#059669]'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {w.is_active ? 'সক্রিয়' : 'লকড'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: MORE MENU */}
          {activeTab === 'more' && (
            <div key="more" className="paylink-page-enter space-y-3.5">
              <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden">
                {[
                  { key: 'referrals', label: 'রেফারেল ও টিম', sub: 'কমিশন রুলস ও রেফারেল তালিকা', icon: Activity, iconCls: 'bg-indigo-50 text-indigo-600' },
                  { key: 'approvals', label: 'ডিপোজিট ও উত্তোলন', sub: 'শীঘ্রই আসছে (Coming Soon)', icon: CreditCard, iconCls: 'bg-amber-50 text-amber-600' },
                  { key: 'settings', label: 'সাইট ও অ্যাপ সেটিংস', sub: 'সাপোর্ট, ব্যানার, নোটিশ, APK', icon: Settings, iconCls: 'bg-emerald-50 text-[#059669]' },
                  { key: 'logs', label: 'অডিট লগ', sub: 'অ্যাডমিন কাজের পূর্ণ হিস্ট্রি', icon: History, iconCls: 'bg-slate-100 text-slate-700' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setActiveTab(item.key)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconCls}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900">{item.label}</div>
                          <div className="text-[11px] text-slate-500 truncate">{item.sub}</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  );
                })}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden">
                <a
                  href="/"
                  className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  <span className="flex items-center gap-3">
                    <ExternalLink className="w-4 h-4 text-slate-500" />
                    <span>মূল সাইটে ফিরে যান</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </a>
                <button
                  type="button"
                  onClick={isPreviewMode ? () => setDevPreview(false) : handleLogout}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <LogOut className="w-4 h-4" />
                    <span>{isPreviewMode ? 'লগইন স্ক্রিন খুলুন' : 'লগ আউট'}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-rose-400" />
                </button>
              </div>
            </div>
          )}

          {/* SUB-PAGE: REFERRALS */}
          {activeTab === 'referrals' && (
            <div key="referrals" className="paylink-page-enter space-y-3.5">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
                <h2 className="text-sm font-extrabold text-slate-900">রেফারেল কমিশন ও বোনাস রুলস</h2>
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      লেভেল 1 দৈনিক কমিশন (৳)
                    </label>
                    <input
                      type="number"
                      value={settings.ref_level1_daily_commission ?? 10}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, ref_level1_daily_commission: Number(e.target.value) }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">
                        লেভেল 1 (30 দিন)
                      </label>
                      <input
                        type="number"
                        value={settings.ref_level1_30d_bonus ?? 330}
                        onChange={(e) =>
                          setSettings((s) => ({ ...s, ref_level1_30d_bonus: Number(e.target.value) }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">
                        লেভেল 2 (30 দিন)
                      </label>
                      <input
                        type="number"
                        value={settings.ref_level2_30d_bonus ?? 110}
                        onChange={(e) =>
                          setSettings((s) => ({ ...s, ref_level2_30d_bonus: Number(e.target.value) }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSettings({
                      ref_level1_daily_commission: settings.ref_level1_daily_commission ?? 10,
                      ref_level1_30d_bonus: settings.ref_level1_30d_bonus ?? 330,
                      ref_level2_30d_bonus: settings.ref_level2_30d_bonus ?? 110,
                    })
                  }
                  className="w-full py-2.5 rounded-xl bg-[#059669] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>রুলস সেভ করুন</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-2">
                <div className="text-sm font-bold text-slate-900">
                  রেফারেল তালিকা ({referrals.length})
                </div>
                {referrals.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400">কোনো রেফারেল রেকর্ড নেই</p>
                ) : (
                  <div className="space-y-2">
                    {referrals.map((r) => (
                      <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">
                            #{r.referrer_display_id || '-'} → #{r.referred_display_id || '-'}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] text-[10px] font-bold">
                            Level {r.level}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 flex justify-between">
                          <span>{r.active_days || 0} দিন</span>
                          <span>
                            {fmtMoney(r.commission_earned)} / {fmtMoney(r.bonus_earned)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-2">
                <div className="text-sm font-bold text-slate-900">
                  পেন্ডিং ডিফার্ড ক্লিক ({pendingRefs.length})
                </div>
                {pendingRefs.length === 0 ? (
                  <p className="text-xs text-slate-400">কোনো পেন্ডিং ক্লিক নেই</p>
                ) : (
                  <div className="space-y-1.5">
                    {pendingRefs.map((pr, idx) => (
                      <div
                        key={pr.id || idx}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between"
                      >
                        <span className="font-bold">Ref: {pr.ref_code || pr.referrer_code || '-'}</span>
                        <span className="text-[10px] text-slate-400">{fmtDate(pr.created_at)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SUB-PAGE: DEPOSIT / WITHDRAW SUMMARY & LIST (READ-ONLY) */}
          {activeTab === 'approvals' && (
            <div key="approvals" className="paylink-page-enter space-y-3.5">
              {/* Deposit Summary */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-slate-900">ডিপোজিট সারসংক্ষেপ (DP)</h2>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669]">
                    Live
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-gradient-to-b from-emerald-50 to-white border border-emerald-200/80 p-3 text-center">
                    <div className="text-[10px] font-bold text-[#059669]">অ্যাপ্রুভড</div>
                    <div className="text-xl font-extrabold text-[#059669] tabular-nums mt-0.5">
                      {dwStats?.dp_approved_count ?? 0}
                    </div>
                    <div className="text-[10px] font-semibold text-emerald-700 tabular-nums mt-0.5">
                      {fmtMoney(dwStats?.dp_approved_amt)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-b from-amber-50 to-white border border-amber-200/80 p-3 text-center">
                    <div className="text-[10px] font-bold text-amber-700">পেন্ডিং</div>
                    <div className="text-xl font-extrabold text-amber-700 tabular-nums mt-0.5">
                      {dwStats?.dp_pending_count ?? 0}
                    </div>
                    <div className="text-[10px] font-semibold text-amber-700 tabular-nums mt-0.5">
                      {fmtMoney(dwStats?.dp_pending_amt)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-b from-rose-50 to-white border border-rose-200/80 p-3 text-center">
                    <div className="text-[10px] font-bold text-rose-600">রিজেক্টেড</div>
                    <div className="text-xl font-extrabold text-rose-600 tabular-nums mt-0.5">
                      {dwStats?.dp_rejected_count ?? 0}
                    </div>
                    <div className="text-[10px] font-semibold text-rose-600 tabular-nums mt-0.5">
                      {fmtMoney(dwStats?.dp_rejected_amt)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Withdraw Summary */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-slate-900">উত্তোলন সারসংক্ষেপ (Withdraw)</h2>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    Read-only
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-gradient-to-b from-emerald-50 to-white border border-emerald-200/80 p-3 text-center">
                    <div className="text-[10px] font-bold text-[#059669]">অ্যাপ্রুভড</div>
                    <div className="text-xl font-extrabold text-[#059669] tabular-nums mt-0.5">
                      {dwStats?.wd_approved_count ?? 0}
                    </div>
                    <div className="text-[10px] font-semibold text-emerald-700 tabular-nums mt-0.5">
                      {fmtMoney(dwStats?.wd_approved_amt)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-b from-amber-50 to-white border border-amber-200/80 p-3 text-center">
                    <div className="text-[10px] font-bold text-amber-700">পেন্ডিং</div>
                    <div className="text-xl font-extrabold text-amber-700 tabular-nums mt-0.5">
                      {dwStats?.wd_pending_count ?? 0}
                    </div>
                    <div className="text-[10px] font-semibold text-amber-700 tabular-nums mt-0.5">
                      {fmtMoney(dwStats?.wd_pending_amt)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-b from-rose-50 to-white border border-rose-200/80 p-3 text-center">
                    <div className="text-[10px] font-bold text-rose-600">রিজেক্টেড</div>
                    <div className="text-xl font-extrabold text-rose-600 tabular-nums mt-0.5">
                      {dwStats?.wd_rejected_count ?? 0}
                    </div>
                    <div className="text-[10px] font-semibold text-rose-600 tabular-nums mt-0.5">
                      {fmtMoney(dwStats?.wd_rejected_amt)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Filterable Deposit & Withdraw List */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {[
                    { key: 'all', label: 'সকল' },
                    { key: 'deposit', label: 'ডিপোজিট' },
                    { key: 'withdraw', label: 'উত্তোলন' },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => {
                        setDwTypeFilter(f.key);
                        loadDwStats(f.key, dwStatusFilter);
                      }}
                      className={`shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-bold cursor-pointer transition ${
                        dwTypeFilter === f.key
                          ? 'bg-[#059669] text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-600'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {[
                    { key: 'all', label: 'সব স্ট্যাটাস' },
                    { key: 'approved', label: 'অ্যাপ্রুভড' },
                    { key: 'pending', label: 'পেন্ডিং' },
                    { key: 'rejected', label: 'রিজেক্টেড' },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => {
                        setDwStatusFilter(f.key);
                        loadDwStats(dwTypeFilter, f.key);
                      }}
                      className={`shrink-0 px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition ${
                        dwStatusFilter === f.key
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-500'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {dwList.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-xs text-slate-400">
                    কোনো লেনদেন পাওয়া যায়নি
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dwList.map((item) => {
                      const isDeposit = item.tx_type === 'deposit';
                      const statusCls =
                        item.norm_status === 'approved'
                          ? 'bg-emerald-50 text-[#059669] border-emerald-200'
                          : item.norm_status === 'pending'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-rose-50 text-rose-600 border-rose-200';
                      const statusText =
                        item.norm_status === 'approved'
                          ? 'অ্যাপ্রুভড'
                          : item.norm_status === 'pending'
                            ? 'পেন্ডিং'
                            : 'রিজেক্টেড';

                      return (
                        <div
                          key={`${item.tx_type}-${item.id}`}
                          className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                                  isDeposit
                                    ? 'bg-emerald-50 text-[#059669]'
                                    : 'bg-sky-50 text-sky-700'
                                }`}
                              >
                                {isDeposit ? 'DP' : 'WD'}
                              </span>
                              <span className="text-[11px] font-extrabold text-slate-900 uppercase">
                                {item.method || '-'}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400">
                                ID #{item.user_display_id || '-'}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 tabular-nums truncate">
                              {item.ref_info || '-'}
                            </div>
                            <div className="text-[10px] text-slate-400">{fmtDate(item.created_at)}</div>
                          </div>

                          <div className="text-right shrink-0 space-y-1">
                            <div
                              className={`text-sm font-extrabold tabular-nums ${
                                isDeposit ? 'text-[#059669]' : 'text-slate-900'
                              }`}
                            >
                              {isDeposit ? '+' : '-'}
                              {fmtMoney(item.amount)}
                            </div>
                            <span
                              className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusCls}`}
                            >
                              {statusText}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SUB-PAGE: SETTINGS */}
          {activeTab === 'settings' && (
            <div key="settings" className="paylink-page-enter">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
                {[
                  { key: 'telegram_support_handle', label: 'টেলিগ্রাম সাপোর্ট হ্যান্ডেল', type: 'text' },
                  { key: 'telegram_support_url', label: 'টেলিগ্রাম সাপোর্ট লিংক', type: 'text' },
                  { key: 'banner_url', label: 'হোম ব্যানার URL', type: 'text' },
                  { key: 'apk_download_url', label: 'APK ডাউনলোড লিংক', type: 'text' },
                  { key: 'notice_text_bn', label: 'নোটিশ টেক্সট (বাংলা)', type: 'text' },
                  { key: 'notice_text_en', label: 'নোটিশ টেক্সট (English)', type: 'text' },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">{f.label}</label>
                    <input
                      type={f.type}
                      value={settings[f.key] || ''}
                      onChange={(e) => setSettings((s) => ({ ...s, [f.key]: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">মিনিমাম উত্তোলন (৳)</label>
                    <input
                      type="number"
                      value={settings.min_withdraw ?? 200}
                      onChange={(e) => setSettings((s) => ({ ...s, min_withdraw: Number(e.target.value) }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">আনলক সময় (ঘন্টা)</label>
                    <input
                      type="number"
                      value={settings.withdraw_unlock_hours ?? 24}
                      onChange={(e) => setSettings((s) => ({ ...s, withdraw_unlock_hours: Number(e.target.value) }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer">
                    <span>হোম নোটিশ চালু রাখুন</span>
                    <input
                      type="checkbox"
                      checked={settings.notice_enabled !== false}
                      onChange={(e) => setSettings((s) => ({ ...s, notice_enabled: e.target.checked }))}
                      className="w-4 h-4 accent-[#059669]"
                    />
                  </label>
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer">
                    <span>অটো উইথড্র চালু</span>
                    <input
                      type="checkbox"
                      checked={settings.auto_withdraw_enabled !== false}
                      onChange={(e) => setSettings((s) => ({ ...s, auto_withdraw_enabled: e.target.checked }))}
                      className="w-4 h-4 accent-[#059669]"
                    />
                  </label>
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-rose-50 text-xs font-bold text-rose-700 cursor-pointer">
                    <span>মেইনটেন্যান্স মোড</span>
                    <input
                      type="checkbox"
                      checked={Boolean(settings.maintenance_mode)}
                      onChange={(e) => setSettings((s) => ({ ...s, maintenance_mode: e.target.checked }))}
                      className="w-4 h-4 accent-rose-600"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => handleSaveSettings(settings)}
                  className="w-full py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>সব সেটিংস সেভ করুন</span>
                </button>
              </div>
            </div>
          )}

          {/* SUB-PAGE: AUDIT LOGS */}
          {activeTab === 'logs' && (
            <div key="logs" className="paylink-page-enter space-y-2.5">
              {logs.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-xs text-slate-400">
                  কোনো অডিট লগ নেই
                </div>
              ) : (
                logs.map((l) => (
                  <div key={l.id} className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900">{l.action}</span>
                      <span className="text-[10px] text-slate-400 shrink-0">{fmtDate(l.created_at)}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">টার্গেট: {l.target_type || '-'}</div>
                    <div className="text-[11px] text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5 break-all">
                      {JSON.stringify(l.details || {})}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </main>

        {/* Fixed 5-Tab Bottom Navigation */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 px-3 pb-2.5 pt-1 pointer-events-none">
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.12)] grid grid-cols-4 py-1.5 pointer-events-auto">
            {BOTTOM_TABS.map((t) => {
              const Icon = t.icon;
              const active = navActiveKey === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className="flex flex-col items-center justify-center gap-0.5 py-1 relative cursor-pointer"
                >
                  {active && (
                    <span className="absolute -top-1.5 w-6 h-1 rounded-full bg-[#059669]" />
                  )}
                  <Icon
                    className={`w-5 h-5 transition-colors ${
                      active ? 'text-[#059669] stroke-[2.3]' : 'text-slate-400 stroke-[1.9]'
                    }`}
                  />
                  <span
                    className={`text-[10px] transition-colors ${
                      active ? 'text-[#059669] font-extrabold' : 'text-slate-500 font-semibold'
                    }`}
                  >
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom Sheet: Adjust Balance */}
        {balanceModal &&
          createPortal(
            <div className="paylink-backdrop-enter fixed inset-0 z-[120] bg-slate-900/50 backdrop-blur-xs flex items-end justify-center">
              <form
                onSubmit={handleAdjustBalance}
                className="paylink-sheet-enter bg-white w-full max-w-[430px] rounded-t-3xl p-5 space-y-3.5 shadow-2xl"
              >
                <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto" />
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    ব্যালেন্স অ্যাডজাস্ট (ID {balanceModal.display_id})
                  </h3>
                  <button type="button" onClick={() => setBalanceModal(null)} className="text-slate-400 cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  বর্তমান ব্যালেন্স: <strong className="text-[#059669]">{fmtMoney(balanceModal.balance)}</strong>
                </p>
                <input
                  type="number"
                  step="0.01"
                  value={balanceDelta}
                  onChange={(e) => setBalanceDelta(e.target.value)}
                  placeholder="পরিমাণ (+100 অথবা -50)"
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={balanceReason}
                  onChange={(e) => setBalanceReason(e.target.value)}
                  placeholder="কারণ লিখুন (অডিট লগে সেভ হবে)"
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#059669] text-white text-sm font-bold cursor-pointer"
                >
                  আপডেট করুন
                </button>
              </form>
            </div>,
            document.body
          )}

        {/* Bottom Sheet: Package Create / Edit */}
        {pkgModal &&
          createPortal(
            <div className="paylink-backdrop-enter fixed inset-0 z-[120] bg-slate-900/50 backdrop-blur-xs flex items-end justify-center">
              <form
                onSubmit={handleSavePackage}
                className="paylink-sheet-enter bg-white w-full max-w-[430px] rounded-t-3xl p-5 space-y-3 shadow-2xl"
              >
                <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto" />
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {pkgModal.id ? 'প্যাকেজ এডিট করুন' : 'নতুন প্যাকেজ'}
                  </h3>
                  <button type="button" onClick={() => setPkgModal(null)} className="text-slate-400 cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">মেথড</label>
                    <select
                      value={pkgModal.method}
                      onChange={(e) => setPkgModal((p) => ({ ...p, method: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                    >
                      <option value="BKASH">BKASH</option>
                      <option value="NAGAD">NAGAD</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">অ্যামাউন্ট (৳)</label>
                    <input
                      type="number"
                      value={pkgModal.amount}
                      onChange={(e) => setPkgModal((p) => ({ ...p, amount: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">কমিশন (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={pkgModal.bonus_rate}
                      onChange={(e) => setPkgModal((p) => ({ ...p, bonus_rate: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">কমিশন/লাভ (৳)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={pkgModal.bonus_amount}
                      onChange={(e) => setPkgModal((p) => ({ ...p, bonus_amount: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Send Money নাম্বার</label>
                  <input
                    type="text"
                    value={pkgModal.send_money_number}
                    onChange={(e) => setPkgModal((p) => ({ ...p, send_money_number: e.target.value }))}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs font-bold text-slate-700">
                  <span>প্যাকেজ চালু রাখুন</span>
                  <input
                    type="checkbox"
                    checked={Boolean(pkgModal.is_active)}
                    onChange={(e) => setPkgModal((p) => ({ ...p, is_active: e.target.checked }))}
                    className="w-4 h-4 accent-[#059669]"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#059669] text-white text-sm font-bold cursor-pointer"
                >
                  সংরক্ষণ করুন
                </button>
              </form>
            </div>,
            document.body
          )}
      </div>
    </div>
  );
}
