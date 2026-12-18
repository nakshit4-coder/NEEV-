import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Lock, Mail, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import { ROLE_HOME_ROUTE } from '../../data/demoAccounts';
import { BrandMark } from '../../components/BrandMark';

type AuthMode = 'login' | 'forgot' | 'reset' | 'register' | 'parent_activate';

export const LoginPage: React.FC = () => {
  const { demoAccounts, loginAsRole, loginWithEmail } = useAuth();
  const { pushToast } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('aarav.sharma@demo.neevfoundation.in');
  const [password, setPassword] = useState('demo1234');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithEmail(email, password, remember);
    if (!res.ok || !res.user) {
      setError(res.error || 'Login failed');
      return;
    }
    pushToast('Signed in (Demo Mode)', `Welcome back, ${res.user.name}`);
    navigate(ROLE_HOME_ROUTE[res.user.role]);
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-[#F8FAFC]">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        {/* Left Form Side */}
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <BrandMark variant="dark" size="sm" />
            <span className="text-[11px] font-semibold text-amber-800 border-b border-amber-400 pb-0.5">
              Client-Side Demo Auth
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3 text-xs">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Student Register' },
              { id: 'parent_activate', label: 'Parent Activation' },
              { id: 'forgot', label: 'Forgot Password' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setMode(t.id as AuthMode);
                  setError('');
                }}
                className={`px-3.5 py-1.5 rounded-lg font-semibold transition-colors ${
                  mode === t.id ? 'bg-[#0B1739] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h1 className="font-display font-bold text-2xl text-[#0B1739]">Portal Sign In</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Enter any demo email or click a role card on the right for 1-click portal access.
                </p>
              </div>
              {error && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
                  {error}
                </p>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="rounded"
                  />
                  Remember me on this browser
                </label>
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-[#2563EB] font-semibold hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#0B1739] hover:bg-[#162961] text-white text-sm font-semibold transition-colors"
              >
                Sign In to Portal
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <div className="space-y-4">
              <KeyRound className="w-8 h-8 text-[#2563EB]" />
              <h2 className="font-display font-bold text-xl text-[#0B1739]">
                Reset Password (Demo)
              </h2>
              <p className="text-xs text-slate-600">
                Enter your registered NEEV email to simulate a password reset link.
              </p>
              <input
                placeholder="Email address"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
              <button
                onClick={() => {
                  pushToast('Reset link simulated', 'Proceeding to password reset screen.');
                  setMode('reset');
                }}
                className="w-full py-2.5 rounded-xl bg-[#0B1739] text-white text-sm font-semibold"
              >
                Send Demo Reset Link
              </button>
            </div>
          )}

          {mode === 'reset' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-xl text-[#0B1739]">Set New Password</h2>
              <input
                type="password"
                placeholder="New password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
              <input
                type="password"
                placeholder="Confirm password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
              <button
                onClick={() => {
                  pushToast('Password updated (Demo)');
                  setMode('login');
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
              >
                Update Password
              </button>
            </div>
          )}

          {mode === 'register' && (
            <div className="space-y-4">
              <UserPlus className="w-7 h-7 text-[#2563EB]" />
              <h2 className="font-display font-bold text-xl text-[#0B1739]">
                Student Portal Registration
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  placeholder="Full Name"
                  className="px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
                />
                <input
                  placeholder="Student Code (e.g. NEEV-26-1001)"
                  className="px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
                />
                <input
                  placeholder="Mobile Number"
                  className="px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
                />
                <input
                  type="password"
                  placeholder="Create Password"
                  className="px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <button
                onClick={() => {
                  const u = loginAsRole('student');
                  pushToast('Demo student account activated', `Signed in as ${u.name}`);
                  navigate(ROLE_HOME_ROUTE.student);
                }}
                className="w-full py-2.5 rounded-xl bg-[#0B1739] text-white text-sm font-semibold"
              >
                Activate & Enter Student Portal
              </button>
            </div>
          )}

          {mode === 'parent_activate' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-xl text-[#0B1739]">
                Parent Account Activation
              </h2>
              <p className="text-xs text-slate-600">
                Link using your registered mobile number and student admission code.
              </p>
              <input
                placeholder="Registered Parent Mobile (+91)"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
              <input
                placeholder="Child Student ID (e.g. NEEV-26-1001)"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
              <button
                onClick={() => {
                  const u = loginAsRole('parent');
                  pushToast('Parent account linked (Demo)', `Signed in as ${u.name}`);
                  navigate(ROLE_HOME_ROUTE.parent);
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
              >
                Activate Parent Portal
              </button>
            </div>
          )}
        </div>

        {/* Right 1-Click Demo Column */}
        <div className="lg:col-span-5 bg-[#0B1739] text-white p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F5B942]">
              <Sparkles className="w-3.5 h-3.5" />
              Instant 1-Click Demo Login
            </p>
            <h2 className="font-display font-bold text-xl mt-1">Choose Any Portal Role</h2>
            <div className="mt-4 space-y-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.id}
                  onClick={() => {
                    loginAsRole(acc.role);
                    navigate(ROLE_HOME_ROUTE[acc.role]);
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-between transition-colors"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{acc.roleLabel}</p>
                    <p className="text-[11px] text-slate-400">{acc.name}</p>
                  </div>
                  <span className="text-[11px] font-semibold text-[#F5B942]">Enter →</span>
                </button>
              ))}
            </div>
          </div>
          <Link to="/explore-demo" className="text-xs text-slate-300 hover:text-white underline">
            View Guided 7-Portal Platform Tour →
          </Link>
        </div>
      </div>
    </div>
  );
};
