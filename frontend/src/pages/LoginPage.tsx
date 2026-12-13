import { LogIn, UserCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoCredentials(role: 'user' | 'admin') {
    setError(null);
    if (role === 'admin') {
      setEmail('admin@eventbooking.local');
      setPassword('Admin@123456');
    } else {
      setEmail('demo@eventbooking.local');
      setPassword('Demo@123456');
    }
  }

  return (
    <AuthLayout
      titlePrefix="Welcome to"
      subtitle="Sign in to discover concerts, nightlife, sports, and live experiences."
    >
      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-sm font-semibold text-white">
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-xl border border-white/20 bg-black/45 px-4 py-2.5 text-sm text-white placeholder:text-zinc-400 backdrop-blur-sm focus:border-[#C6F135] focus:bg-black/65 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-semibold text-white">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 w-full rounded-xl border border-white/20 bg-black/45 px-4 py-2.5 text-sm text-white placeholder:text-zinc-400 backdrop-blur-sm focus:border-[#C6F135] focus:bg-black/65 focus:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6F135] px-4 py-3 text-[15px] font-[650] text-[#101010] shadow-lg shadow-[#C6F135]/20 transition hover:bg-[#d4f755] disabled:opacity-50"
        >
          <LogIn className="h-4 w-4" />
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="mt-5 rounded-2xl border border-white/15 bg-black/35 p-3.5 backdrop-blur-sm">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-300">
          <UserCheck className="h-3.5 w-3.5 text-[#C6F135]" />
          Quick Demo Accounts
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fillDemoCredentials('user')}
            className="rounded-lg border border-white/20 bg-black/45 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-[#C6F135] hover:text-[#C6F135]"
          >
            Fill User Demo
          </button>
          <button
            type="button"
            onClick={() => fillDemoCredentials('admin')}
            className="rounded-lg border border-white/20 bg-black/45 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-[#C6F135] hover:text-[#C6F135]"
          >
            Fill Admin Demo
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-zinc-300">
        New to Vita?{' '}
        <Link to="/register" className="font-bold text-[#C6F135] hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
