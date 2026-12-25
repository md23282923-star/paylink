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
import { BkashIcon, NagadIcon } from '../components/BrandIcons';

function MethodLogo({ method, className = 'w-10 h-10 rounded-xl' }) {
  const m = String(method || '').toUpperCase();
  if (m.includes('BKASH')) return <BkashIcon className={className} />;
  if (m.includes('NAGAD')) return <NagadIcon className={className} />;
  return (
    <div className={`${className} bg-emerald-50 text-[#0D8E5A] flex items-center justify-center font-extrabold text-xs`}>
      {m.slice(0, 2) || 'PL'}
    </div>
  );
}

function Admin3DTabIcon({ tab, active }) {
  const gradMain = active ? `url(#adm-${tab}-em-main)` : `url(#adm-${tab}-sl-main)`;
  const gradDark = active ? `url(#adm-${tab}-em-dark)` : `url(#adm-${tab}-sl-dark)`;
  const gradLight = active ? `url(#adm-${tab}-em-light)` : `url(#adm-${tab}-sl-light)`;
  const shadowClass = active
    ? 'drop-shadow-[0_3px_6px_rgba(13,142,90,0.35)]'
    : 'drop-shadow-[0_2px_3px_rgba(15,23,42,0.14)]';

  const defs = (
    <defs>
      <linearGradient id={`adm-${tab}-em-main`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#34D399" />
        <stop offset="55%" stopColor="#0D8E5A" />
        <stop offset="100%" stopColor="#047857" />
      </linearGradient>
      <linearGradient id={`adm-${tab}-em-dark`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#0D8E5A" />
        <stop offset="100%" stopColor="#065F46" />
      </linearGradient>
      <linearGradient id={`adm-${tab}-em-light`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#A7F3D0" />
        <stop offset="100%" stopColor="#10B981" />
      </linearGradient>

      <linearGradient id={`adm-${tab}-sl-main`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#CBD5E1" />
        <stop offset="55%" stopColor="#64748B" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id={`adm-${tab}-sl-dark`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#64748B" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
      <linearGradient id={`adm-${tab}-sl-light`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F1F5F9" />
        <stop offset="100%" stopColor="#94A3B8" />
      </linearGradient>
    </defs>
  );

  if (tab === 'overview') {
    return (
      <svg viewBox="0 0 24 24" className={`w-[22px] h-[22px] ${shadowClass}`}>
        {defs}
        <path d="M4 11.2L12 5l8 6.2V20a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20v-8.8Z" fill={gradMain} />
        <path d="M12 5l8 6.2V20a1.5 1.5 0 0 1-1.5 1.5H12V5Z" fill={gradDark} opacity="0.4" />
        <path d="M2.6 11.4a1 1 0 0 1 .15-1.4l8.6-7a1 1 0 0 1 1.3 0l8.6 7a1 1 0 1 1-1.26 1.55L12 5.05 4 11.55a1 1 0 0 1-1.4-.15Z" fill={gradLight} />
        <rect x="9.7" y="13.5" width="4.6" height="8" rx="1.2" fill="#FFFFFF" fillOpacity="0.92" />
      </svg>
    );
  }
  if (tab === 'users') {
    return (
      <svg viewBox="0 0 24 24" className={`w-[22px] h-[22px] ${shadowClass}`}>
        {defs}
        <circle cx="9.5" cy="8" r="3.6" fill={gradMain} />
        <circle cx="16.2" cy="9.2" r="2.6" fill={gradLight} />
        <path d="M3.2 19.3c0-3 3-5 6.3-5s6.3 2 6.3 5c0 .7-.6 1.2-1.2 1.2H4.4c-.6 0-1.2-.5-1.2-1.2Z" fill={gradMain} />
        <path d="M15.4 14.8c2.6.3 4.8 1.8 4.8 4.4 0 .7-.5 1.3-1.2 1.3h-2.5c.3-.5.4-1.1.4-1.8 0-1.6-.6-2.9-1.5-3.9Z" fill={gradDark} opacity="0.65" />
      </svg>
    );
  }
  if (tab === 'approvals') {
    return (
      <svg viewBox="0 0 24 24" className={`w-[22px] h-[22px] ${shadowClass}`}>
        {defs}
        <rect x="4.5" y="4.2" width="13.5" height="5" rx="1.4" fill={gradLight} />
        <rect x="2.5" y="6.8" width="18" height="13.2" rx="3" fill={gradMain} />
        <path d="M2.5 15.5h18v1.5a3 3 0 0 1-3 3h-12a3 3 0 0 1-3-3v-1.5Z" fill={gradDark} opacity="0.35" />
        <rect x="14.5" y="10.8" width="7" height="5.2" rx="1.8" fill={gradDark} />
        <circle cx="17.4" cy="13.4" r="1.15" fill="#FFFFFF" fillOpacity="0.95" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={`w-[22px] h-[22px] ${shadowClass}`}>
      {defs}
      <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2.2" fill={gradMain} />
      <rect x="13" y="3.5" width="7.5" height="7.5" rx="2.2" fill={gradLight} />
      <rect x="3.5" y="13" width="7.5" height="7.5" rx="2.2" fill={gradDark} opacity="0.8" />
      <rect x="13" y="13" width="7.5" height="7.5" rx="2.2" fill={gradMain} />
    </svg>
  );
}

const BOTTOM_TABS = [
  { key: 'overview', label: 'হোম', icon: Home },
  { key: 'users', label: 'ইউজার', icon: Users },
  { key: 'approvals', label: 'DP / WD', icon: CreditCard },
  { key: 'more', label: 'আরও', icon: MoreHorizontal },
];

const PAGE_TITLES = {
  overview: 'PayLink Admin',
  users: 'ইউজার ম্যানেজমেন্ট',
  approvals: 'ডিপোজিট / উত্তোলন',
  more: 'আরও মেনু',
  referrals: 'রেফারেল ও টিম',
  settings: 'সাইট ও অ্যাপ সেটিংস',
  logs: 'অডিট লগ',
};

const SUB_PAGES = new Set(['referrals', 'settings', 'logs']);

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
            <img
              src="./paylink-header-logo.jpg"
              alt="PayLink"
              className="h-10 w-auto object-contain mix-blend-multiply mb-3"
            />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-[#0D8E5A] text-[11px] font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>অ্যাডমিন প্যানেল</span>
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

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center text-[11px] text-slate-400">
            <span>PayLink Admin • Secure RPC Protected</span>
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
  const [devPreview, setDevPreview] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reviewingId, setReviewingId] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [confirmInput, setConfirmInput] = useState('');
  const [confirmBusy, setConfirmBusy] = useState(false);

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
  const [logFilter, setLogFilter] = useState('all'); // 'all' | 'dw' | 'user' | 'settings'
  const [logSearch, setLogSearch] = useState('');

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
    const [ovRes, dwRes] = await Promise.all([
      supabase.rpc('admin_get_overview'),
      supabase.rpc('admin_list_dw', { p_type: 'all', p_status: 'all', p_limit: 5 }),
    ]);
    if (!ovRes.error) setOverview(ovRes.data);
    if (!dwRes.error) setDwList(Array.isArray(dwRes.data) ? dwRes.data : []);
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
    setDevPreview(false);
    setAdminInfo(null);
    setOverview(null);
    setDwStats(null);
    setDwList([]);
    setUsers([]);
    setReferrals([]);
    setPendingRefs([]);
    setLogs([]);
    setActiveTab('overview');
  };

  const handleToggleBan = (u) => {
    const nextBan = !u.is_banned;
    setConfirmInput('');
    setConfirmModal({
      title: nextBan ? `ইউজার #${u.display_id} ব্লক করুন` : `ইউজার #${u.display_id} আনব্লক করুন`,
      message: nextBan
        ? 'ব্লক করলে এই ইউজার আর লগইন করতে পারবে না এবং লগইন পেজে ব্লক নোটিশ দেখবে।'
        : 'আনব্লক করলে ইউজারটি আবার স্বাভাবিকভাবে লগইন করতে পারবে।',
      tone: nextBan ? 'rose' : 'emerald',
      confirmLabel: nextBan ? 'ব্লক করুন' : 'আনব্লক করুন',
      withInput: nextBan,
      inputPlaceholder: 'ব্লক করার কারণ লিখুন (ঐচ্ছিক)...',
      onConfirm: async (reasonText) => {
        const reason = nextBan ? reasonText.trim() || 'Admin action' : '';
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
      },
    });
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

  const handleUnlockWallet = (w) => {
    setConfirmInput('');
    setConfirmModal({
      title: 'নাম্বার আনলক নিশ্চিত করুন',
      message: `${w.method} ${w.account_number} স্থায়ীভাবে আনলক করবেন?`,
      tone: 'emerald',
      confirmLabel: 'আনলক করুন',
      withInput: false,
      onConfirm: async () => {
        const { error } = await supabase.rpc('admin_unlock_withdrawal_account', {
          p_account_id: w.id,
          p_reason: 'Admin unlock',
        });
        if (error) notify(error.message, 'error');
        else {
          notify('নাম্বারটি আনলক হয়েছে');
          loadWallets(walletSearch, walletFilter);
        }
      },
    });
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

  const handleDeletePackage = (id) => {
    setConfirmInput('');
    setConfirmModal({
      title: 'প্যাকেজ মুছে ফেলুন',
      message: 'এই প্যাকেজটি স্থায়ীভাবে মুছে ফেলবেন?',
      tone: 'rose',
      confirmLabel: 'মুছে ফেলুন',
      withInput: false,
      onConfirm: async () => {
        const { error } = await supabase.rpc('admin_delete_package', { p_id: id });
        if (error) notify(error.message, 'error');
        else {
          notify('প্যাকেজ মুছে ফেলা হয়েছে');
          loadPackages();
        }
      },
    });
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

  const handleReviewDw = (item, action) => {
    const isDeposit = item.tx_type === 'deposit';
    const isApprove = action === 'approve';
    const actionLabel = isApprove ? 'অ্যাপ্রুভ' : 'রিজেক্ট';
    const typeLabel = isDeposit ? 'ডিপোজিট' : 'উত্তোলন';

    setConfirmInput('');
    setConfirmModal({
      title: `${typeLabel} ${actionLabel} নিশ্চিত করুন`,
      message: `ID #${item.user_display_id || '-'} (${item.method || ''}) এর ${fmtMoney(item.amount)} ${typeLabel} ${actionLabel} করবেন?${
        !isDeposit && !isApprove ? ' রিজেক্ট করলে টাকা ইউজারের ব্যালেন্সে ফেরত যাবে।' : ''
      }`,
      tone: isApprove ? 'emerald' : 'rose',
      confirmLabel: actionLabel,
      withInput: false,
      onConfirm: async () => {
        setReviewingId(item.id);
        try {
          const rpcName = isDeposit ? 'admin_review_deposit' : 'admin_review_withdraw';
          const payload = isDeposit
            ? { p_deposit_id: item.id, p_action: action, p_reason: `Admin ${action}` }
            : { p_tx_id: item.id, p_action: action, p_reason: `Admin ${action}` };

          const { error } = await supabase.rpc(rpcName, payload);
          if (error) {
            notify(error.message || `${actionLabel} করা যায়নি`, 'error');
            return;
          }

          notify(
            isApprove
              ? `${typeLabel} সফলভাবে অ্যাপ্রুভ হয়েছে`
              : `${typeLabel} রিজেক্ট করা হয়েছে`
          );
          await Promise.all([loadDwStats(dwTypeFilter, dwStatusFilter), loadOverview()]);
        } finally {
          setReviewingId(null);
        }
      },
    });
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
    <div className="min-h-screen w-full bg-[#e9efec] flex justify-center">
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

        {/* Top Header (Matched to PayLink Main Site) */}
        <header className="sticky top-0 z-30 h-[60px] bg-white border-b border-slate-100 px-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            {isSubPage ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('more')}
                  className="w-9 h-9 rounded-xl bg-emerald-50 text-[#0D8E5A] flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Back"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2.4]" />
                </button>
                <h1 className="text-[16px] font-bold text-slate-800 truncate">
                  {PAGE_TITLES[activeTab]}
                </h1>
              </>
            ) : (
              <img
                src="./paylink-header-logo.jpg"
                alt="PayLink"
                width={144}
                height={36}
                className="h-9 max-h-[44px] w-auto object-contain mix-blend-multiply select-none"
              />
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isSubPage && (
              <span className="px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 text-[11px] font-bold text-[#0D8E5A] uppercase">
                {adminInfo?.role === 'super_admin' ? 'Admin' : adminInfo?.role || 'Admin'}
              </span>
            )}
            <button
              type="button"
              onClick={refreshActiveTab}
              className="w-9 h-9 rounded-lg bg-slate-50/80 border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:border-emerald-200 hover:text-[#0D8E5A] flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin text-[#0D8E5A]' : ''}`} />
            </button>
          </div>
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

              {/* 2x2 KPI Grid (PayLink Fintech Tiles) */}
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'ব্লকড ইউজার', val: overview?.banned_users ?? 0, icon: Ban, iconCls: 'bg-rose-50 text-rose-600', valCls: 'text-rose-600' },
                  { label: 'সক্রিয় প্যাকেজ', val: overview?.active_packages ?? 0, icon: Package, iconCls: 'bg-emerald-50 text-[#0D8E5A]', valCls: 'text-[#0D8E5A]' },
                  { label: 'মোট রেফারেল', val: overview?.total_referrals ?? 0, icon: Users, iconCls: 'bg-sky-50 text-sky-600', valCls: 'text-slate-900' },
                  { label: 'রেফার কমিশন', val: fmtMoney(overview?.total_ref_commission), icon: Wallet, iconCls: 'bg-emerald-50 text-[#0D8E5A]', valCls: 'text-[#0D8E5A]' },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="bg-white rounded-2xl border border-emerald-100/80 p-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex items-center gap-2.5"
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${kpi.iconCls}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold text-slate-500 truncate">{kpi.label}</div>
                        <div className={`text-sm font-extrabold tabular-nums truncate ${kpi.valCls}`}>
                          {kpi.val}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Actions (PayLink Icon Grid) */}
              <div className="bg-white rounded-2xl border border-emerald-100/80 p-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { key: 'approvals', label: 'DP / WD', icon: CreditCard, cls: 'bg-emerald-50 text-[#0D8E5A]' },
                    { key: 'users', label: 'ইউজার', icon: Users, cls: 'bg-sky-50 text-sky-600' },
                    { key: 'referrals', label: 'রেফারেল', icon: Activity, cls: 'bg-indigo-50 text-indigo-600' },
                    { key: 'settings', label: 'সেটিংস', icon: Settings, cls: 'bg-amber-50 text-amber-600' },
                  ].map((qa) => {
                    const Icon = qa.icon;
                    return (
                      <button
                        key={qa.key}
                        type="button"
                        onClick={() => setActiveTab(qa.key)}
                        className="flex flex-col items-center justify-center gap-1.5 py-2 rounded-xl hover:bg-emerald-50/50 cursor-pointer"
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${qa.cls}`}>
                          <Icon className="w-4.5 h-4.5" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-700">{qa.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recent Activity (DP & Withdraw only with Method Logos) */}
              <div className="bg-white rounded-2xl border border-emerald-100/80 p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xs font-extrabold text-slate-900">সাম্প্রতিক ডিপোজিট ও উত্তোলন</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('approvals')}
                    className="text-[11px] font-bold text-[#0D8E5A] cursor-pointer"
                  >
                    সব দেখুন
                  </button>
                </div>
                {dwList.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400">কোনো লেনদেন নেই</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {dwList.slice(0, 5).map((item) => {
                      const isDeposit = item.tx_type === 'deposit';
                      const statusCls =
                        item.norm_status === 'approved'
                          ? 'text-[#0D8E5A]'
                          : item.norm_status === 'pending'
                            ? 'text-amber-600'
                            : 'text-rose-600';
                      const statusText =
                        item.norm_status === 'approved'
                          ? 'অ্যাপ্রুভড'
                          : item.norm_status === 'pending'
                            ? 'পেন্ডিং'
                            : 'রিজেক্টেড';

                      return (
                        <div key={`${item.tx_type}-${item.id}`} className="py-2.5 space-y-2 text-xs">
                          <div className="flex items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <MethodLogo method={item.method} className="w-9 h-9 rounded-xl" />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${
                                      isDeposit ? 'bg-emerald-50 text-[#0D8E5A]' : 'bg-sky-50 text-sky-700'
                                    }`}
                                  >
                                    {isDeposit ? 'DP' : 'WD'}
                                  </span>
                                  <span className="font-bold text-slate-800 uppercase">{item.method}</span>
                                  <span className="text-[10px] text-slate-400">#{item.user_display_id || '-'}</span>
                                </div>
                                <div className="text-[10px] text-slate-400 mt-0.5">{fmtDate(item.created_at)}</div>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className={`font-extrabold tabular-nums ${isDeposit ? 'text-[#0D8E5A]' : 'text-slate-900'}`}>
                                {isDeposit ? '+' : '-'}
                                {fmtMoney(item.amount)}
                              </div>
                              <div className={`text-[10px] font-bold ${statusCls}`}>{statusText}</div>
                            </div>
                          </div>
                          {item.norm_status === 'pending' && (
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                disabled={reviewingId === item.id}
                                onClick={() => handleReviewDw(item, 'approve')}
                                className="py-1.5 rounded-lg bg-[#0D8E5A] hover:bg-[#059669] disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer"
                              >
                                {reviewingId === item.id ? 'অপেক্ষা...' : 'অ্যাপ্রুভ'}
                              </button>
                              <button
                                type="button"
                                disabled={reviewingId === item.id}
                                onClick={() => handleReviewDw(item, 'reject')}
                                className="py-1.5 rounded-lg bg-rose-50 border border-rose-200 disabled:opacity-50 text-rose-600 text-[11px] font-bold cursor-pointer"
                              >
                                রিজেক্ট
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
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
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#0D8E5A]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#0D8E5A] hover:bg-[#059669] text-white text-xs font-bold cursor-pointer"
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
                        ? 'bg-[#0D8E5A] text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {visibleUsers.length === 0 ? (
                <div className="bg-white rounded-2xl border border-emerald-100/80 p-8 text-center text-xs text-slate-400">
                  কোনো ইউজার পাওয়া যায়নি
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleUsers.map((u) => (
                    <div
                      key={u.id}
                      className="bg-white rounded-2xl border border-emerald-100/80 p-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0 ${
                              u.is_banned
                                ? 'bg-rose-50 text-rose-600 border border-rose-100'
                                : 'bg-gradient-to-br from-[#10B981] to-[#0D8E5A] text-white shadow-xs'
                            }`}
                          >
                            #{String(u.display_id || '?').slice(-3)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[13px] font-extrabold text-slate-900">ID {u.display_id}</span>
                              <span
                                className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                                  u.is_banned
                                    ? 'bg-rose-50 text-rose-600 border border-rose-200/70'
                                    : 'bg-emerald-50 text-[#0D8E5A] border border-emerald-200/70'
                                }`}
                              >
                                {u.is_banned ? 'ব্লকড' : 'সক্রিয়'}
                              </span>
                            </div>
                            <div className="text-[11px] font-semibold text-slate-600 tabular-nums truncate">
                              {u.phone || '-'}
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>রেজিস্টার: {fmtDate(u.created_at)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-[10px] font-semibold text-slate-400">ব্যালেন্স</div>
                          <div className="text-sm font-extrabold text-[#0D8E5A] tabular-nums">
                            {fmtMoney(u.balance)}
                          </div>
                          <div className="text-[10px] text-slate-500 font-medium mt-0.5">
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
                          className="py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-200/70 text-[#0D8E5A] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Wallet className="w-3.5 h-3.5" />
                          <span>ব্যালেন্স</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleBan(u)}
                          className={`py-1.5 rounded-xl font-bold text-xs border flex items-center justify-center gap-1.5 cursor-pointer ${
                            u.is_banned
                              ? 'bg-sky-50 border-sky-200/70 text-sky-700 hover:bg-sky-100/70'
                              : 'bg-rose-50 border-rose-200/70 text-rose-600 hover:bg-rose-100/70'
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
                  { key: 'settings', label: 'সাইট ও অ্যাপ সেটিংস', sub: 'সাপোর্ট, ব্যানার, নোটিশ, APK', icon: Settings, iconCls: 'bg-emerald-50 text-[#0D8E5A]' },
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

              <div className="bg-white rounded-2xl border border-emerald-100/80 divide-y divide-slate-100 shadow-xs overflow-hidden">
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

          {/* TAB 3: DEPOSIT / WITHDRAW SUMMARY & APPROVALS */}
          {activeTab === 'approvals' && (
            <div key="approvals" className="paylink-page-enter space-y-3">
              {/* Compact Hero Summary Card (DP + Withdraw Side-by-Side) */}
              <div className="paylink-hero-gradient rounded-[20px] p-3.5 text-white">
                <div className="grid grid-cols-2 gap-2.5 relative z-10">
                  {[
                    {
                      title: 'ডিপোজিট (DP)',
                      appC: dwStats?.dp_approved_count ?? 0,
                      appA: dwStats?.dp_approved_amt,
                      penC: dwStats?.dp_pending_count ?? 0,
                      penA: dwStats?.dp_pending_amt,
                      rejC: dwStats?.dp_rejected_count ?? 0,
                      rejA: dwStats?.dp_rejected_amt,
                    },
                    {
                      title: 'উত্তোলন (WD)',
                      appC: dwStats?.wd_approved_count ?? 0,
                      appA: dwStats?.wd_approved_amt,
                      penC: dwStats?.wd_pending_count ?? 0,
                      penA: dwStats?.wd_pending_amt,
                      rejC: dwStats?.wd_rejected_count ?? 0,
                      rejA: dwStats?.wd_rejected_amt,
                    },
                  ].map((box) => (
                    <div
                      key={box.title}
                      className="rounded-2xl bg-white/14 backdrop-blur-xs border border-white/20 p-2.5 space-y-1.5"
                    >
                      <div className="text-[11px] font-extrabold text-white flex items-center justify-between">
                        <span>{box.title}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-200" />
                      </div>
                      <div className="space-y-1 text-[10px]">
                        <div className="flex items-center justify-between">
                          <span className="text-emerald-100">অ্যাপ্রুভড ({box.appC})</span>
                          <span className="font-bold tabular-nums">{fmtMoney(box.appA)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-amber-200">পেন্ডিং ({box.penC})</span>
                          <span className="font-bold tabular-nums">{fmtMoney(box.penA)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-rose-200">রিজেক্টেড ({box.rejC})</span>
                          <span className="font-bold tabular-nums">{fmtMoney(box.rejA)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Filterable Deposit & Withdraw List */}
              <div className="space-y-2">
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
                          ? 'bg-[#0D8E5A] text-white shadow-xs'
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
                    { key: 'pending', label: 'পেন্ডিং' },
                    { key: 'approved', label: 'অ্যাপ্রুভড' },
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
                          ? 'bg-[#0D8E5A] text-white'
                          : 'bg-white border border-slate-200 text-slate-500'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {dwList.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-emerald-100/80 p-8 text-center text-xs text-slate-400">
                    কোনো লেনদেন পাওয়া যায়নি
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dwList.map((item) => {
                      const isDeposit = item.tx_type === 'deposit';
                      const statusCls =
                        item.norm_status === 'approved'
                          ? 'bg-emerald-50 text-[#0D8E5A] border-emerald-200'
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
                          className="bg-white rounded-2xl border border-emerald-100/80 p-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <MethodLogo method={item.method} className="w-10 h-10 rounded-xl" />
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span
                                    className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${
                                      isDeposit
                                        ? 'bg-emerald-50 text-[#0D8E5A]'
                                        : 'bg-sky-50 text-sky-700'
                                    }`}
                                  >
                                    {isDeposit ? 'DP' : 'WD'}
                                  </span>
                                  <span className="text-[11px] font-extrabold text-slate-900 uppercase">
                                    {item.method || '-'}
                                  </span>
                                  <span className="text-[10px] font-semibold text-slate-400">
                                    #{item.user_display_id || '-'}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-600 tabular-nums truncate">
                                  {item.ref_info || '-'}
                                </div>
                                <div className="text-[10px] text-slate-400">{fmtDate(item.created_at)}</div>
                              </div>
                            </div>

                            <div className="text-right shrink-0 space-y-1">
                              <div
                                className={`text-sm font-extrabold tabular-nums ${
                                  isDeposit ? 'text-[#0D8E5A]' : 'text-slate-900'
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

                          {item.norm_status === 'pending' && (
                            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                              <button
                                type="button"
                                disabled={reviewingId === item.id}
                                onClick={() => handleReviewDw(item, 'approve')}
                                className="py-2 rounded-xl bg-[#0D8E5A] hover:bg-[#059669] disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{reviewingId === item.id ? 'অপেক্ষা...' : 'অ্যাপ্রুভ'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={reviewingId === item.id}
                                onClick={() => handleReviewDw(item, 'reject')}
                                className="py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 disabled:opacity-50 text-rose-600 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>রিজেক্ট</span>
                              </button>
                            </div>
                          )}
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
            <div key="settings" className="paylink-page-enter space-y-3">
              {/* Card 1: Withdraw & Auto Notice */}
              <div className="bg-white rounded-2xl border border-emerald-100/80 p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#0D8E5A] flex items-center justify-center">
                      <Wallet className="w-3.5 h-3.5" />
                    </div>
                    <h3 className="text-xs font-extrabold text-slate-900">উত্তোলন ও হোম নোটিশ</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#0D8E5A] text-[10px] font-bold">
                    Auto Sync
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">মিনিমাম উত্তোলন (৳)</label>
                    <input
                      type="number"
                      min="1"
                      value={settings.min_withdraw ?? 200}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const num = raw === '' ? '' : Math.max(1, Number(raw));
                        setSettings((s) => {
                          const displayNum = raw === '' ? 200 : num;
                          const syncNotice = (prev, fallback) => {
                            const base = (prev || fallback).trim();
                            if (/৳\s*\d+(?:\.\d+)?/.test(base)) {
                              return base.replace(/৳\s*\d+(?:\.\d+)?/g, `৳ ${displayNum}`);
                            }
                            return fallback;
                          };
                          return {
                            ...s,
                            min_withdraw: num,
                            notice_text_bn: syncNotice(
                              s.notice_text_bn,
                              `সর্বনিম্ন উত্তোলন ৳ ${displayNum} • 24 ঘন্টা অটো সার্ভিস চালু আছে`
                            ),
                            notice_text_en: syncNotice(
                              s.notice_text_en,
                              `Min withdraw ৳ ${displayNum} • 24/7 automated service active`
                            ),
                          };
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-extrabold text-[#0D8E5A] focus:outline-none focus:border-[#0D8E5A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">আনলক সময় (ঘন্টা)</label>
                    <input
                      type="number"
                      min="1"
                      value={settings.withdraw_unlock_hours ?? 24}
                      onChange={(e) => setSettings((s) => ({ ...s, withdraw_unlock_hours: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-extrabold text-slate-800 focus:outline-none focus:border-[#0D8E5A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">নোটিশ টেক্সট (বাংলা)</label>
                  <input
                    type="text"
                    value={settings.notice_text_bn || ''}
                    onChange={(e) => setSettings((s) => ({ ...s, notice_text_bn: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#0D8E5A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">নোটিশ টেক্সট (English)</label>
                  <input
                    type="text"
                    value={settings.notice_text_en || ''}
                    onChange={(e) => setSettings((s) => ({ ...s, notice_text_en: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#0D8E5A]"
                  />
                </div>
              </div>

              {/* Card 2: Task Commission & Amount Ranges */}
              {(() => {
                const rot = {
                  ...DEFAULT_ROTATION_CONFIG,
                  ...(settings.task_rotation_config || {}),
                };
                const setRot = (patch) =>
                  setSettings((s) => ({
                    ...s,
                    task_rotation_config: { ...rot, ...patch },
                  }));
                return (
                  <div className="bg-white rounded-2xl border border-emerald-100/80 p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#0D8E5A] flex items-center justify-center">
                          <Package className="w-3.5 h-3.5" />
                        </div>
                        <h3 className="text-xs font-extrabold text-slate-900">টাস্ক কমিশন ও লিমিট</h3>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#0D8E5A] text-[10px] font-bold">
                        Live Sync
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        সকল টাস্ক কমিশন (%) — সব টাস্কে একই হবে
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={rot.manual_commission_rate ?? ''}
                        onChange={(e) => {
                          const v = e.target.value;
                          setRot({ manual_commission_rate: v === '' ? null : Number(v) });
                        }}
                        placeholder="যেমন: 3.00 (খালি রাখলে অটো রেট)"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-extrabold text-[#0D8E5A] focus:outline-none focus:border-[#0D8E5A]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          নগদ সর্বনিম্ন (৳ 100+)
                        </label>
                        <input
                          type="number"
                          min="100"
                          max="20000"
                          value={rot.nagad_min_amount ?? 100}
                          onChange={(e) => setRot({ nagad_min_amount: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0D8E5A]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          নগদ সর্বোচ্চ (৳ 20,000)
                        </label>
                        <input
                          type="number"
                          min="100"
                          max="20000"
                          value={rot.nagad_max_amount ?? 20000}
                          onChange={(e) => setRot({ nagad_max_amount: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0D8E5A]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          বিকাশ সর্বনিম্ন (৳ 300+)
                        </label>
                        <input
                          type="number"
                          min="300"
                          max="20000"
                          value={rot.bkash_min_amount ?? 300}
                          onChange={(e) => setRot({ bkash_min_amount: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0D8E5A]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          বিকাশ সর্বোচ্চ (৳ 20,000)
                        </label>
                        <input
                          type="number"
                          min="300"
                          max="20000"
                          value={rot.bkash_max_amount ?? 20000}
                          onChange={(e) => setRot({ bkash_max_amount: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0D8E5A]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Card 3: Support & App Links */}
              <div className="bg-white rounded-2xl border border-emerald-100/80 p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="text-xs font-extrabold text-slate-900">সাপোর্ট ও অ্যাপ লিংক</h3>
                </div>
                {[
                  { key: 'telegram_support_handle', label: 'টেলিগ্রাম সাপোর্ট হ্যান্ডেল' },
                  { key: 'telegram_support_url', label: 'টেলিগ্রাম সাপোর্ট লিংক' },
                  { key: 'banner_url', label: 'হোম ব্যানার URL' },
                  { key: 'apk_download_url', label: 'APK ডাউনলোড লিংক' },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">{f.label}</label>
                    <input
                      type="text"
                      value={settings[f.key] || ''}
                      onChange={(e) => setSettings((s) => ({ ...s, [f.key]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#0D8E5A]"
                    />
                  </div>
                ))}
              </div>

              {/* Card 3: System Toggles */}
              <div className="bg-white rounded-2xl border border-emerald-100/80 p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-2">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Settings className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="text-xs font-extrabold text-slate-900">সিস্টেম কন্ট্রোল</h3>
                </div>

                {[
                  {
                    key: 'notice_enabled',
                    label: 'হোম নোটিশ চালু রাখুন',
                    checked: settings.notice_enabled !== false,
                    onChange: (v) => setSettings((s) => ({ ...s, notice_enabled: v })),
                    danger: false,
                  },
                  {
                    key: 'auto_withdraw_enabled',
                    label: 'অটো উইথড্র চালু',
                    checked: settings.auto_withdraw_enabled !== false,
                    onChange: (v) => setSettings((s) => ({ ...s, auto_withdraw_enabled: v })),
                    danger: false,
                  },
                  {
                    key: 'maintenance_mode',
                    label: 'মেইনটেন্যান্স মোড',
                    checked: Boolean(settings.maintenance_mode),
                    onChange: (v) => setSettings((s) => ({ ...s, maintenance_mode: v })),
                    danger: true,
                  },
                ].map((tog) => (
                  <div
                    key={tog.key}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl border ${
                      tog.danger ? 'bg-rose-50/70 border-rose-100' : 'bg-slate-50/70 border-slate-100'
                    }`}
                  >
                    <span className={`text-xs font-bold ${tog.danger ? 'text-rose-700' : 'text-slate-700'}`}>
                      {tog.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => tog.onChange(!tog.checked)}
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                        tog.checked ? (tog.danger ? 'bg-rose-600' : 'bg-[#0D8E5A]') : 'bg-slate-300'
                      }`}
                      aria-label={tog.label}
                    >
                      <div
                        className={`w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                          tog.checked ? 'translate-x-4.5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  const rot = settings.task_rotation_config || {};
                  const nMin = Math.min(20000, Math.max(100, Number(rot.nagad_min_amount || 100)));
                  const nMax = Math.min(20000, Math.max(nMin, Number(rot.nagad_max_amount || 20000)));
                  const bMin = Math.min(20000, Math.max(300, Number(rot.bkash_min_amount || 300)));
                  const bMax = Math.min(20000, Math.max(bMin, Number(rot.bkash_max_amount || 20000)));
                  const manRate = Number(rot.manual_commission_rate);
                  handleSaveSettings({
                    ...settings,
                    min_withdraw: Math.max(1, Number(settings.min_withdraw || 200)),
                    withdraw_unlock_hours: Math.max(1, Number(settings.withdraw_unlock_hours || 24)),
                    task_rotation_config: {
                      ...rot,
                      manual_commission_rate: Number.isFinite(manRate) && manRate > 0 ? manRate : null,
                      nagad_min_amount: nMin,
                      nagad_max_amount: nMax,
                      bkash_min_amount: bMin,
                      bkash_max_amount: bMax,
                    },
                  });
                }}
                className="w-full py-3 rounded-2xl bg-[#0D8E5A] hover:bg-[#059669] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{busy ? 'সেভ হচ্ছে...' : 'সব সেটিংস সেভ করুন'}</span>
              </button>
            </div>
          )}

          {/* SUB-PAGE: AUDIT LOGS */}
          {activeTab === 'logs' && (
            <div key="logs" className="paylink-page-enter space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="অ্যাকশন, মেথড বা কারণ খুঁজুন..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#0D8E5A]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  { key: 'all', label: 'সকল' },
                  { key: 'dw', label: 'DP / WD' },
                  { key: 'user', label: 'ইউজার' },
                  { key: 'settings', label: 'সেটিংস' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setLogFilter(f.key)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                      logFilter === f.key
                        ? 'bg-[#0D8E5A] text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {(() => {
                const actionMeta = {
                  DEPOSIT_APPROVED: { title: 'ডিপোজিট অ্যাপ্রুভ', badge: 'bg-emerald-50 text-[#0D8E5A] border-emerald-200', cat: 'dw' },
                  DEPOSIT_REJECTED: { title: 'ডিপোজিট রিজেক্ট', badge: 'bg-rose-50 text-rose-600 border-rose-200', cat: 'dw' },
                  WITHDRAW_APPROVED: { title: 'উত্তোলন অ্যাপ্রুভ', badge: 'bg-emerald-50 text-[#0D8E5A] border-emerald-200', cat: 'dw' },
                  WITHDRAW_REJECTED: { title: 'উত্তোলন রিজেক্ট', badge: 'bg-rose-50 text-rose-600 border-rose-200', cat: 'dw' },
                  USER_BANNED: { title: 'ইউজার ব্লক', badge: 'bg-rose-50 text-rose-600 border-rose-200', cat: 'user' },
                  USER_UNBANNED: { title: 'ইউজার আনব্লক', badge: 'bg-sky-50 text-sky-700 border-sky-200', cat: 'user' },
                  BALANCE_ADJUSTED: { title: 'ব্যালেন্স অ্যাডজাস্ট', badge: 'bg-emerald-50 text-[#0D8E5A] border-emerald-200', cat: 'user' },
                  SETTINGS_UPDATED: { title: 'সেটিংস আপডেট', badge: 'bg-amber-50 text-amber-700 border-amber-200', cat: 'settings' },
                };

                const q = logSearch.trim().toLowerCase();
                const filteredLogs = logs.filter((l) => {
                  const meta = actionMeta[l.action] || { title: l.action, cat: 'other' };
                  if (logFilter !== 'all' && meta.cat !== logFilter) return false;
                  if (!q) return true;
                  const hay = `${l.action} ${meta.title} ${l.target_type || ''} ${JSON.stringify(l.details || {})}`.toLowerCase();
                  return hay.includes(q);
                });

                if (filteredLogs.length === 0) {
                  return (
                    <div className="bg-white rounded-2xl border border-emerald-100/80 p-8 text-center text-xs text-slate-400">
                      কোনো অডিট লগ নেই
                    </div>
                  );
                }

                return (
                  <div className="space-y-2">
                    {filteredLogs.map((l) => {
                      const meta = actionMeta[l.action] || {
                        title: l.action,
                        badge: 'bg-slate-100 text-slate-700 border-slate-200',
                      };
                      const d = l.details || {};
                      const chips = [];
                      if (d.method) chips.push(`মেথড: ${d.method}`);
                      if (d.amount !== undefined) chips.push(`পরিমাণ: ${fmtMoney(d.amount)}`);
                      if (d.delta !== undefined) chips.push(`পরিবর্তন: ${d.delta > 0 ? '+' : ''}${fmtMoney(d.delta)}`);
                      if (d.new_balance !== undefined) chips.push(`নতুন ব্যালেন্স: ${fmtMoney(d.new_balance)}`);
                      if (d.reason) chips.push(`কারণ: ${d.reason}`);

                      return (
                        <div
                          key={l.id}
                          className="bg-white rounded-2xl border border-emerald-100/80 p-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.badge}`}>
                              {meta.title}
                            </span>
                            <span className="text-[10px] text-slate-400 shrink-0">{fmtDate(l.created_at)}</span>
                          </div>
                          {chips.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {chips.map((c, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded-lg bg-slate-50 border border-slate-100 text-[10px] font-semibold text-slate-600"
                                >
                                  {c}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}
        </main>

        {/* Floating Dock Bottom Navigation (Matched to PayLink Main Site) */}
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[406px] z-40 pb-[env(safe-area-inset-bottom)]">
          <nav
            aria-label="Admin Bottom Navigation"
            className="bg-white border border-slate-100 rounded-[22px] shadow-[0_8px_24px_rgba(15,23,42,0.10)] grid grid-cols-4 h-[62px] items-center"
          >
            {BOTTOM_TABS.map((t) => {
              const active = navActiveKey === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className="relative flex flex-col items-center justify-center h-full gap-1 cursor-pointer select-none"
                >
                  {active && (
                    <span className="absolute top-0 w-7 h-[3px] rounded-b-full bg-[#0D8E5A]" />
                  )}
                  <Admin3DTabIcon tab={t.key} active={active} />
                  <span
                    className={`text-[11px] leading-none transition-colors ${
                      active ? 'text-[#0D8E5A] font-bold' : 'text-[#64748B] font-medium'
                    }`}
                  >
                    {t.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sheet: Adjust Balance */}
        {balanceModal &&
          createPortal(
            <div className="paylink-backdrop-enter fixed inset-0 z-[120] bg-slate-900/55 backdrop-blur-xs flex items-end justify-center">
              <form
                onSubmit={handleAdjustBalance}
                className="paylink-sheet-enter bg-white w-full max-w-[430px] rounded-t-3xl border-t border-emerald-100 p-5 space-y-3.5 shadow-2xl"
              >
                <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#0D8E5A] flex items-center justify-center">
                      <Wallet className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        ব্যালেন্স অ্যাডজাস্ট (ID {balanceModal.display_id})
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        বর্তমান ব্যালেন্স: <strong className="text-[#0D8E5A]">{fmtMoney(balanceModal.balance)}</strong>
                      </p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setBalanceModal(null)} className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="number"
                  step="0.01"
                  value={balanceDelta}
                  onChange={(e) => setBalanceDelta(e.target.value)}
                  placeholder="পরিমাণ (+100 অথবা -50)"
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50/70 border border-slate-200 text-sm font-bold focus:outline-none focus:border-[#0D8E5A]"
                />
                <input
                  type="text"
                  value={balanceReason}
                  onChange={(e) => setBalanceReason(e.target.value)}
                  placeholder="কারণ লিখুন (অডিট লগে সেভ হবে)"
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50/70 border border-slate-200 text-sm focus:outline-none focus:border-[#0D8E5A]"
                />
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setBalanceModal(null)}
                    className="py-3 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="py-3 rounded-xl bg-[#0D8E5A] hover:bg-[#059669] text-white text-sm font-bold shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    আপডেট করুন
                  </button>
                </div>
              </form>
            </div>,
            document.body
          )}

        {/* PayLink Styled Confirm / Prompt Modal */}
        {confirmModal &&
          createPortal(
            <div className="paylink-backdrop-enter fixed inset-0 z-[130] bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-5">
              <div className="paylink-sheet-enter bg-white w-full max-w-[360px] rounded-3xl border border-emerald-100 p-5 shadow-2xl space-y-3.5">
                <div className="flex flex-col items-center text-center">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2.5 ${
                      confirmModal.tone === 'rose'
                        ? 'bg-rose-50 text-rose-600 border border-rose-100'
                        : 'bg-emerald-50 text-[#0D8E5A] border border-emerald-100'
                    }`}
                  >
                    {confirmModal.tone === 'rose' ? (
                      <Ban className="w-6 h-6" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6" />
                    )}
                  </div>
                  <h3 className="text-[15px] font-extrabold text-slate-900">{confirmModal.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">{confirmModal.message}</p>
                </div>

                {confirmModal.withInput && (
                  <input
                    type="text"
                    value={confirmInput}
                    onChange={(e) => setConfirmInput(e.target.value)}
                    placeholder={confirmModal.inputPlaceholder || ''}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#0D8E5A]"
                  />
                )}

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={confirmBusy}
                    onClick={() => setConfirmModal(null)}
                    className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="button"
                    disabled={confirmBusy}
                    onClick={async () => {
                      const fn = confirmModal.onConfirm;
                      const val = confirmInput;
                      setConfirmBusy(true);
                      try {
                        await fn(val);
                      } finally {
                        setConfirmBusy(false);
                        setConfirmModal(null);
                      }
                    }}
                    className={`py-2.5 rounded-xl text-white text-xs font-bold shadow-md disabled:opacity-60 cursor-pointer ${
                      confirmModal.tone === 'rose'
                        ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
                        : 'bg-[#0D8E5A] hover:bg-[#059669] shadow-emerald-600/20'
                    }`}
                  >
                    {confirmBusy ? 'অপেক্ষা...' : confirmModal.confirmLabel || 'নিশ্চিত'}
                  </button>
                </div>
              </div>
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
