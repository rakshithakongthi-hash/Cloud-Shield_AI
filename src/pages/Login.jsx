import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Shield,
  UserCheck,
  Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDemoAccounts } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { user, login, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authLoading && user) {
    return <Navigate to="/" replace />;
  }

  const demoAccounts = getDemoAccounts();
  const demoAdmin = demoAccounts.find((u) => u.role === 'admin');
  const demoAnalyst = demoAccounts.find((u) => u.role === 'analyst');

  function validateForm() {
    const errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setAuthError('');

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const { user: signedInUser, error } = await login(email.trim(), password);
      if (error || !signedInUser) {
        setAuthError(error || 'Invalid credentials. Please try again.');
        return;
      }
      navigate('/', { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoCredentials(demoAccount) {
    if (!demoAccount) return;
    setEmail(demoAccount.email);
    setPassword(demoAccount.password);
    setFieldErrors({});
    setAuthError('');
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050814] px-4 py-10 text-slate-100">
      {/* Background radial accents */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-purple-600/15 blur-3xl" />

      <div className="relative z-10 w-full max-w-md">
        <div className="glass-card rounded-2xl p-6 sm:p-8">
          {/* Logo & Header */}
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-glow-blue">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <h1 className="mt-4 text-xl font-bold tracking-tight text-white sm:text-2xl">
              CloudShield AI
            </h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Sign in to access your Risk Command Center
            </p>
          </div>

          {/* Demo Accounts Notice */}
          <div className="mt-5 rounded-xl border border-indigo-500/25 bg-indigo-950/35 p-3 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <div>
                <p className="font-semibold text-blue-200">Prototype Demo Accounts</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                  These are simulated demo credentials stored locally for this frontend prototype.
                  Production auth will use Supabase Auth &amp; Row Level Security.
                </p>
              </div>
            </div>
          </div>

          {/* Quick-fill Demo Buttons */}
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fillDemoCredentials(demoAdmin)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-200 transition hover:border-blue-400/50 hover:bg-blue-500/20"
            >
              <Shield className="h-3.5 w-3.5 text-blue-400" />
              Use demo admin
            </button>
            <button
              type="button"
              onClick={() => fillDemoCredentials(demoAnalyst)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:bg-purple-500/20"
            >
              <UserCheck className="h-3.5 w-3.5 text-purple-400" />
              Use demo analyst
            </button>
          </div>

          {/* Authentication Error Banner */}
          {authError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{authError}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                  placeholder="name@technova.com"
                  className={`w-full rounded-xl border bg-slate-900/80 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 outline-none transition focus:ring-2 ${
                    fieldErrors.email
                      ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-800 focus:border-blue-500/60 focus:ring-blue-500/20'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-[11px] text-rose-400">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                  placeholder="Enter your password"
                  className={`w-full rounded-xl border bg-slate-900/80 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 outline-none transition focus:ring-2 ${
                    fieldErrors.password
                      ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-800 focus:border-blue-500/60 focus:ring-blue-500/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-[11px] text-rose-400">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-glow-blue transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Reference credentials summary */}
          <div className="mt-5 border-t border-slate-800/80 pt-4 text-[11px] text-slate-400">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Admin: <code className="text-blue-300">admin@technova.com</code> /{' '}
                <code className="text-slate-300">Admin@123</code>
              </span>
            </div>
            <div className="mt-1 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Analyst: <code className="text-purple-300">analyst@technova.com</code> /{' '}
                <code className="text-slate-300">Analyst@123</code>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
