import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Fingerprint,
  Gift,
  Globe,
  Lock,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AuthScreen() {
  const { lang, setLanguage, login, register, showToast } = useApp();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [refCode, setRefCode] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setPhone('');
    setPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ phone, password });
      } else {
        if (!agreeTerms) {
          showToast(
            lang === 'bn'
              ? 'অনুগ্রহ করে শর্তাবলী ও গোপনীয়তা নীতি মেনে নিন'
              : 'Please accept the Terms & Privacy Policy',
            'error'
          );
          return;
        }
        await register({ name, phone, password, refCode });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between px-5 py-6"
      style={{
        background: 'linear-gradient(180deg, #F0FDF4 0%, #FFFFFF 45%, #F8FAFC 100%)',
      }}
    >
      {/* 1. Top Language Switcher */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setLanguage(lang === 'bn' ? 'en' : 'bn')}
          className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E2E8F0] shadow-xs px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-300 cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} />
          <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
        </button>
      </div>

      {/* Center Content */}
      <div className="flex-1 flex flex-col justify-center py-2 w-full max-w-sm mx-auto space-y-5">
        {/* 2. Large Stacked Brand Header */}
        <div className="flex flex-col items-center text-center">
          <img
            src="./paylink-auth-logo.png"
            alt="PayLink — নিরাপদ ডিজিটাল ব্যালেন্স ও ইনকাম প্ল্যাটফর্ম"
            className="w-56 h-auto object-contain select-none paylink-page-enter"
          />
          {lang === 'en' && (
            <p className="text-xs text-slate-500 mt-1.5">
              Safe Digital Balance & Earning Platform
            </p>
          )}
        </div>

        {/* 3. Segmented Tab Switcher */}
        <div className="w-full max-w-sm mx-auto bg-slate-100/90 p-1 rounded-full border border-slate-200/60 grid grid-cols-2">
          <button
            type="button"
            onClick={() => handleModeChange('login')}
            className={`py-2.5 rounded-full text-sm cursor-pointer transition-colors ${
              mode === 'login'
                ? 'bg-[#059669] text-white font-bold shadow-sm'
                : 'bg-transparent text-slate-600 font-medium hover:text-slate-800'
            }`}
          >
            {lang === 'bn' ? 'লগইন' : 'Login'}
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('register')}
            className={`py-2.5 rounded-full text-sm cursor-pointer transition-colors ${
              mode === 'register'
                ? 'bg-[#059669] text-white font-bold shadow-sm'
                : 'bg-transparent text-slate-600 font-medium hover:text-slate-800'
            }`}
          >
            {lang === 'bn' ? 'নতুন অ্যাকাউন্ট' : 'Register'}
          </button>
        </div>

        {/* 4. Floating Label / Clean Stacked Input Cards */}
        <form key={mode} onSubmit={handleSubmit} className="space-y-3 paylink-page-enter">
          {mode === 'register' && (
            <div className="bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 shadow-2xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15 flex items-center gap-3">
              <User className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.8} />
              <div className="flex-1 min-w-0">
                <label className="block text-[11px] text-slate-400 leading-tight">
                  {lang === 'bn' ? 'পুরো নাম' : 'Full Name'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={lang === 'bn' ? 'আপনার নাম লিখুন' : 'Enter your name'}
                  className="w-full text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent mt-0.5"
                />
              </div>
            </div>
          )}

          {/* Phone Input Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 shadow-2xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15 flex items-center gap-3">
            <Phone className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.8} />
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] text-slate-400 leading-tight">
                {lang === 'bn' ? 'ফোন নম্বর' : 'Phone Number'}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent mt-0.5"
              />
            </div>
          </div>

          {/* Password Input Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 shadow-2xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15 flex items-center gap-3">
            <Lock className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.8} />
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] text-slate-400 leading-tight">
                {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lang === 'bn' ? 'পাসওয়ার্ড দিন' : 'Enter password'}
                className="w-full text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent mt-0.5"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {mode === 'login' ? (
            <>
              <div className="flex justify-end pt-0.5">
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      lang === 'bn'
                        ? 'পাসওয়ার্ড রিসেট করতে সাপোর্ট সেন্টারে যোগাযোগ করুন'
                        : 'Contact Support Center to reset your password'
                    )
                  }
                  className="text-xs font-medium text-emerald-600 hover:text-emerald-700 cursor-pointer"
                >
                  {lang === 'bn' ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot Password?'}
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#059669] hover:bg-[#047857] disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer mt-1"
              >
                <span>
                  {submitting
                    ? lang === 'bn'
                      ? 'অপেক্ষা করুন...'
                      : 'Please wait...'
                    : lang === 'bn'
                      ? 'লগইন করুন'
                      : 'Sign In'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  showToast(
                    lang === 'bn'
                      ? 'প্রথমে ফোন নম্বর ও পাসওয়ার্ড দিয়ে লগইন করুন'
                      : 'Sign in with phone and password first'
                  )
                }
                className="w-full mt-4 py-1 flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-emerald-600 cursor-pointer"
              >
                <Fingerprint className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                <span>
                  {lang === 'bn'
                    ? 'ফিঙ্গারপ্রিন্ট দিয়ে লগইন করুন'
                    : 'Login with Fingerprint'}
                </span>
              </button>
            </>
          ) : (
            <>
              {/* Referral Code Input Card */}
              <div className="bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 shadow-2xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15 flex items-center gap-3">
                <Gift className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.8} />
                <div className="flex-1 min-w-0">
                  <label className="block text-[11px] text-slate-400 leading-tight">
                    {lang === 'bn'
                      ? 'রেফারেল কোড (ঐচ্ছিক)'
                      : 'Referral Code (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={refCode}
                    onChange={(e) => setRefCode(e.target.value)}
                    placeholder={lang === 'bn' ? 'যেমন: ID 10159' : 'e.g. ID 10159'}
                    className="w-full text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent mt-0.5"
                  />
                </div>
              </div>

              {/* Terms Checkbox Row */}
              <button
                type="button"
                onClick={() => setAgreeTerms((prev) => !prev)}
                className="flex items-center gap-2 text-left py-1 cursor-pointer"
              >
                <span
                  className={`w-4 h-4 rounded-sm flex items-center justify-center border shrink-0 transition-colors ${
                    agreeTerms
                      ? 'bg-[#059669] border-[#059669] text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {agreeTerms && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span className="text-xs text-slate-600">
                  {lang === 'bn' ? (
                    <>
                      আমি{' '}
                      <span className="text-emerald-600 font-medium">
                        শর্তাবলী ও গোপনীয়তা নীতি
                      </span>{' '}
                      মেনে নিচ্ছি
                    </>
                  ) : (
                    <>
                      I agree to the{' '}
                      <span className="text-emerald-600 font-medium">
                        Terms & Privacy Policy
                      </span>
                    </>
                  )}
                </span>
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#059669] hover:bg-[#047857] disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {submitting
                    ? lang === 'bn'
                      ? 'অ্যাকাউন্ট তৈরি হচ্ছে...'
                      : 'Creating Account...'
                    : lang === 'bn'
                      ? 'অ্যাকাউন্ট তৈরি করুন'
                      : 'Create Account'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </form>
      </div>

      {/* 5. Bottom Security Footer */}
      <div className="flex items-center justify-center gap-1.5 pt-3 text-[11px] text-slate-400">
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
