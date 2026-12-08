import React, { useState } from 'react';
import {
  ShieldCheck,
  User,
  Lock,
  ArrowRight,
  ArrowLeft,
  Flower2,
  Sparkles,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import SecurityCaptcha from './SecurityCaptcha';
import { UserProfile, UserRole } from '../../types/auth';
import { cn } from '../../lib/utils';

interface LoginPageProps {
  onLoginSuccess: (user: UserProfile) => void;
  onBackToLanding?: () => void;
}

export default function LoginPage({ onLoginSuccess, onBackToLanding }: LoginPageProps) {
  const [activeTab, setActiveTab] = useState<UserRole>('customer');
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Admin form state
  const [adminEmail, setAdminEmail] = useState('admin@crowdsense.ai');
  const [adminPassword, setAdminPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);

  // Customer form state
  const [customerEmail, setCustomerEmail] = useState('visitor@crowdsense.ai');
  const [customerName, setCustomerName] = useState('Alex Mercer');

  // Handle Google OAuth Select
  const handleGoogleAccountSelect = (account: { name: string; email: string; avatar: string }) => {
    if (!isCaptchaValid) {
      setErrorMsg('Please solve the security captcha before completing Google sign-in.');
      setShowGoogleModal(false);
      return;
    }

    const user: UserProfile = {
      id: `usr_google_${Date.now()}`,
      name: account.name,
      email: account.email,
      avatar: account.avatar,
      role: 'customer',
      authProvider: 'google',
    };
    setShowGoogleModal(false);
    onLoginSuccess(user);
  };

  // Handle Customer Form Login
  const handleCustomerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isCaptchaValid) {
      setErrorMsg('Please verify the security captcha to proceed.');
      return;
    }

    const user: UserProfile = {
      id: `usr_cust_${Date.now()}`,
      name: customerName || 'Nashik Visitor',
      email: customerEmail,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
      role: 'customer',
      authProvider: 'password',
    };

    onLoginSuccess(user);
  };

  // Handle Admin Login
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (adminEmail === 'admin@crowdsense.ai' && adminPassword === 'admin123') {
      const user: UserProfile = {
        id: 'usr_admin_01',
        name: 'Chief Security Officer',
        email: 'admin@crowdsense.ai',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
        role: 'admin',
        authProvider: 'password',
      };
      onLoginSuccess(user);
    } else {
      setErrorMsg('Invalid administrative credentials. Use admin@crowdsense.ai / admin123');
    }
  };

  // Quick 1-click Demo Fill
  const handleInstantDemoAdmin = () => {
    const user: UserProfile = {
      id: 'usr_admin_01',
      name: 'Operations Director',
      email: 'admin@crowdsense.ai',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
      role: 'admin',
      authProvider: 'password',
    };
    onLoginSuccess(user);
  };

  const handleInstantDemoCustomer = () => {
    const user: UserProfile = {
      id: 'usr_cust_demo',
      name: 'Maya Lin',
      email: 'maya.lin@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
      role: 'customer',
      authProvider: 'google',
    };
    onLoginSuccess(user);
  };

  return (
    <div className="sai-login-shell sanctuary-theme min-h-screen relative flex items-center justify-center p-4 bg-neutral-950 overflow-hidden text-neutral-100 selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Soft architectural forms echo the temple courtyard without distracting from sign in. */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(193,155,96,0.2),transparent_62%)]" />
        <div className="absolute -top-48 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full border border-amber-900/10" />
        <div className="absolute -top-32 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full border border-amber-900/10" />
      </div>

      {/* Back to Home Button */}
      {onBackToLanding && (
        <button
          type="button"
          onClick={onBackToLanding}
          className="absolute top-6 left-6 z-20 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neutral-900/80 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 transition-colors text-xs font-mono cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to visitor page</span>
        </button>
      )}

      {/* Login Portal Card */}
      <div className="sai-login-card relative z-10 w-full max-w-md bg-neutral-900/90 border border-neutral-800 rounded-3xl shadow-2xl backdrop-blur-xl p-7 flex flex-col gap-6">
        {/* Header */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mb-2">
            <Flower2 className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-display">
            CrowdSense <span className="text-cyan-400 font-mono text-sm uppercase">Nashik Pilgrim Guide</span>
          </h2>
          <p className="text-xs text-neutral-400 max-w-xs mx-auto">
            Nashik–Trimbakeshwar Simhastha · regional crowd and journey planning
          </p>
        </div>

        {/* Role Switcher Tabs */}
        <div className="grid grid-cols-2 p-1 bg-neutral-950 rounded-xl border border-neutral-800">
          <button
            type="button"
            onClick={() => {
              setActiveTab('customer');
              setErrorMsg(null);
            }}
            className={cn(
              "py-2 px-3 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer flex items-center justify-center gap-2",
              activeTab === 'customer'
                ? "bg-cyan-500 text-black shadow-md shadow-cyan-500/20 font-bold"
                : "text-neutral-400 hover:text-white"
            )}
          >
            <User className="w-3.5 h-3.5" />
            <span>Visitor guide</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('admin');
              setErrorMsg(null);
            }}
            className={cn(
              "py-2 px-3 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer flex items-center justify-center gap-2",
              activeTab === 'admin'
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20 font-bold"
                : "text-neutral-400 hover:text-white"
            )}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Campus operations</span>
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tab 1: Customer Authentication Flow */}
        {activeTab === 'customer' && (
          <div className="flex flex-col gap-4">
            <div className="p-3 bg-neutral-950/60 rounded-xl border border-neutral-800 text-[11px] text-neutral-400 leading-relaxed">
              <strong className="text-cyan-300">Nashik pilgrim guide:</strong> Explore crowd conditions around the Kumbh, nearby sacred places, transport options, and accommodation.
            </div>

            {/* Google Sign-In Button */}
            <button
              type="button"
              onClick={() => {
                if (!isCaptchaValid) {
                  setErrorMsg('Please solve the security captcha below before Google sign-in.');
                  return;
                }
                setShowGoogleModal(true);
              }}
              className="w-full py-2.5 px-4 bg-white hover:bg-neutral-100 text-neutral-900 rounded-xl text-xs font-semibold flex items-center justify-center gap-3 transition-colors cursor-pointer shadow-md shadow-white/5"
            >
              {/* Google Colored Logo */}
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.87c2.27-2.09 3.67-5.18 3.67-9.15z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3.05c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.25v3.15C3.25 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.25C.45 8.22 0 10.05 0 12s.45 3.78 1.25 5.39l4.02-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.25 2.64 1.25 6.61l4.02 3.15c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-3">
              <div className="h-px bg-neutral-800 flex-1" />
              <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                or sign in with email
              </span>
              <div className="h-px bg-neutral-800 flex-1" />
            </div>

            {/* Customer Form */}
            <form onSubmit={handleCustomerLogin} className="flex flex-col gap-3">
              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">Your Full Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">Email Address</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="visitor@example.com"
                  className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Security Captcha Challenge (Required for user access) */}
              <div className="pt-1">
                <SecurityCaptcha onVerify={setIsCaptchaValid} />
              </div>

              <button
                type="submit"
                disabled={!isCaptchaValid}
                className={cn(
                  "w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg",
                  isCaptchaValid
                    ? "bg-cyan-500 hover:bg-cyan-400 text-black shadow-cyan-500/20 font-bold"
                    : "bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60"
                )}
              >
                <span>Open visitor guidance</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Quick Demo Customer Button */}
            <button
              type="button"
              onClick={handleInstantDemoCustomer}
              className="text-center text-[11px] font-mono text-cyan-400 hover:text-cyan-300 hover:underline cursor-pointer pt-1"
            >
              ⚡ Quick demo: Explore the Nashik Kumbh journey planner
            </button>
          </div>
        )}

        {/* Tab 2: Admin Authentication Flow */}
        {activeTab === 'admin' && (
          <div className="flex flex-col gap-4">
            <div className="p-3 bg-blue-950/20 rounded-xl border border-blue-500/30 text-[11px] text-blue-300 leading-relaxed">
              <strong className="text-white">Crowd operations:</strong> View area activity, connect camera feeds, and monitor crowd movement with the CrowdSense detector.
            </div>

            <form onSubmit={handleAdminLogin} className="flex flex-col gap-3">
              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">Steward email</label>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">Operations password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-neutral-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-600/20"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Open operations console</span>
              </button>
            </form>

            {/* Quick Demo Admin Button */}
            <button
              type="button"
              onClick={handleInstantDemoAdmin}
              className="text-center text-[11px] font-mono text-blue-400 hover:text-blue-300 hover:underline cursor-pointer pt-1"
            >
              ⚡ Demo operations access
            </button>
          </div>
        )}
      </div>

      {/* Google OAuth Simulation Modal */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6 flex flex-col gap-4 text-neutral-200">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.87c2.27-2.09 3.67-5.18 3.67-9.15z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3.05c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.25v3.15C3.25 21.36 7.33 24 12 24z" />
                  <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.25C.45 8.22 0 10.05 0 12s.45 3.78 1.25 5.39l4.02-3.15z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.25 2.64 1.25 6.61l4.02 3.15c.95-2.85 3.6-4.96 6.73-4.96z" />
                </svg>
                <span className="font-semibold text-sm text-white">Sign in with Google</span>
              </div>
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
                className="text-xs text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-neutral-400">
              Choose an account to continue to <strong>CrowdSense AI</strong>
            </p>

            {/* Account List */}
            <div className="flex flex-col gap-2">
              {[
                {
                  name: 'Alex Mercer',
                  email: 'alex.mercer@gmail.com',
                  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
                },
                {
                  name: 'Sarah Connor',
                  email: 'sarah.c@gmail.com',
                  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
                },
                {
                  name: 'David Vance',
                  email: 'd.vance@techcorp.io',
                  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
                },
              ].map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleGoogleAccountSelect(acc)}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-neutral-800 transition-colors text-left cursor-pointer border border-transparent hover:border-neutral-700"
                >
                  <img
                    src={acc.avatar}
                    alt={acc.name}
                    className="w-9 h-9 rounded-full object-cover border border-neutral-700"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-white">{acc.name}</span>
                    <span className="text-[11px] text-neutral-400 font-mono">{acc.email}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-neutral-800 flex justify-between text-[11px] text-neutral-500">
              <span>Google Identity Service</span>
              <span>Encrypted & Verified</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
