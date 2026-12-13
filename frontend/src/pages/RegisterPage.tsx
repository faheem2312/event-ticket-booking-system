import { Ticket, UserPlus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#101010] px-4 py-12">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#C6F135]/10 blur-3xl" />

      <section className="relative w-full max-w-md rounded-3xl border border-[#2C2C2C] bg-[#202020] p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C6F135] text-[#101010] shadow-lg shadow-[#C6F135]/25">
            <Ticket className="h-6 w-6 stroke-[2.4]" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
            Join <span className="brand-wordmark text-3xl">Vita<span className="text-[#C6F135]">.</span></span>
          </h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Book concerts, festivals, sports, and theatre in seconds.
          </p>
        </div>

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
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-4 py-2.5 text-sm text-white placeholder:text-[#6B6B6B] focus:border-[#C6F135] focus:outline-none"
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
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-4 py-2.5 text-sm text-white placeholder:text-[#6B6B6B] focus:border-[#C6F135] focus:outline-none"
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
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-4 py-2.5 text-sm text-white placeholder:text-[#6B6B6B] focus:border-[#C6F135] focus:outline-none"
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6F135] px-4 py-3 text-sm font-extrabold text-[#101010] shadow-lg shadow-[#C6F135]/20 transition hover:bg-[#d4f755] disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#A3A3A3]">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-[#C6F135] hover:underline">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
