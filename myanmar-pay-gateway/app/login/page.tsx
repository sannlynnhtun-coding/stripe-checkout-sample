'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Sign in failed.');
      return;
    }

    router.push(data.redirectTo || '/');
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-display font-semibold text-base flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 bg-[var(--color-accent)] inline-block" />
            <span>MyanmarPay Gateway</span>
          </Link>
          <Link href="/register" className="cobalt-link text-sm">Register merchant</Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md cut p-8">
          <h1 className="text-2xl mb-1.5">Sign in</h1>
          <p className="text-sm text-[var(--color-muted)] mb-6">
            Access the Merchant Portal or Gateway Admin Console.
          </p>

          {error && (
            <div className="mb-5 p-3.5 cut-sm border-[var(--color-err)] text-[var(--color-err)] text-xs flex items-center gap-2">
              <span aria-hidden="true">✕</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block label-grotesk text-xs mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="password" className="block label-grotesk text-xs mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field-input"
              />
            </div>

            <div className="pt-2">
              <button type="submit" disabled={loading} className="key key--primary w-full">
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </div>
          </form>

          <p className="text-xs text-[var(--color-muted)] text-center mt-6 pt-5 border-t border-[var(--color-rule)]">
            New merchant?{' '}
            <Link href="/register" className="cobalt-link font-medium">
              Submit an application
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
