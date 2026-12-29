'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function RegisterPage() {
  const [form, setForm] = useState({ businessName: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Registration failed.');
      return;
    }
    setMessage(data.message);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-display font-semibold text-base flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 bg-[var(--color-accent)] inline-block" />
            <span>MyanmarPay Gateway</span>
          </Link>
          <Link href="/login" className="cobalt-link text-sm">Sign in</Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md cut p-8">
          <h1 className="text-2xl mb-1.5">Register merchant</h1>
          <p className="text-sm text-[var(--color-muted)] mb-6">
            New accounts start in Pending until approved by a gateway administrator.
          </p>

          {error && (
            <div className="mb-5 p-3.5 cut-sm border-[var(--color-err)] text-[var(--color-err)] text-xs flex items-center gap-2">
              <span aria-hidden="true">✕</span>
              <span>{error}</span>
            </div>
          )}
          {message && (
            <div className="mb-5 p-3.5 cut-sm border-[var(--color-ok)] text-[var(--color-ok)] text-xs flex items-center gap-2">
              <span aria-hidden="true">✓</span>
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="businessName" className="block label-grotesk text-xs mb-1.5">
                Business or shop name
              </label>
              <input
                id="businessName"
                type="text"
                required
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="email" className="block label-grotesk text-xs mb-1.5">
                Work email
              </label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block label-grotesk text-xs mb-1.5">
                Phone number
              </label>
              <input
                id="phone"
                type="text"
                required
                value={form.phone}
                placeholder="09xxxxxxxxx"
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="field-input font-mono-code"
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
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="field-input"
              />
            </div>

            <div className="pt-2">
              <button type="submit" disabled={loading} className="key key--primary w-full">
                {loading ? 'Submitting application...' : 'Submit application'}
              </button>
            </div>
          </form>

          <p className="text-xs text-[var(--color-muted)] text-center mt-6 pt-5 border-t border-[var(--color-rule)]">
            Already approved?{' '}
            <Link href="/login" className="cobalt-link font-medium">
              Sign in to portal
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
