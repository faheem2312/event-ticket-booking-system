import { UserPlus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      titlePrefix="Join"
      subtitle="Book concerts, festivals, sports, and theatre in seconds."
    >
      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label htmlFor="reg-name" className="block text-sm font-semibold text-white">
            Full Name
          </label>
          <input
            id="reg-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Faheem Mansuri"
            className="mt-1.5 w-full rounded-xl border border-white/20 bg-black/45 px-4 py-2.5 text-sm text-white placeholder:text-zinc-400 backdrop-blur-sm focus:border-[#C6F135] focus:bg-black/65 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-sm font-semibold text-white">
            Email Address
          </label>
          <input
            id="reg-email"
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
          <label htmlFor="reg-password" className="block text-sm font-semibold text-white">
            Password (min 6 characters)
          </label>
          <input
            id="reg-password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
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
          <UserPlus className="h-4 w-4" />
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-300">
        Already registered?{' '}
        <Link to="/login" className="font-bold text-[#C6F135] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
