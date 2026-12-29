'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { MerchantUrls } from '@/lib/types';

interface Props {
  merchant: {
    merchantId: string;
    businessName: string;
    email: string;
    status: string;
    shopStatus: string;
    apiKey: string;
  };
  initialUrls: MerchantUrls | null;
}

export default function MerchantDashboardClient({ merchant, initialUrls }: Props) {
  const router = useRouter();
  const [urls, setUrls] = useState({
    shopUrl: initialUrls?.shopUrl ?? 'http://localhost:5001',
    successUrl: initialUrls?.successUrl ?? 'http://localhost:5001/Checkout/Success',
    cancelUrl: initialUrls?.cancelUrl ?? 'http://localhost:5001/Checkout/Cancel',
    webhookUrl: initialUrls?.webhookUrl ?? 'http://localhost:5001/api/myanmarpay/webhook',
  });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);

  async function saveUrls(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    setErr('');
    const res = await fetch('/api/merchant/urls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(urls),
    });
    const data = await res.json();
    if (!res.ok) setErr(data.error);
    else {
      setMsg(data.message);
      router.refresh();
    }
  }

  async function verifyUrls() {
    setMsg('');
    setErr('');
    const res = await fetch('/api/merchant/urls/verify', { method: 'POST' });
    const data = await res.json();
    if (!res.ok) setErr(data.error);
    else {
      setMsg(data.message);
      router.refresh();
    }
  }

  async function copyApiKey() {
    await navigator.clipboard.writeText(merchant.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  const isActive = merchant.shopStatus === 'Active';

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-display font-semibold text-base flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 bg-[var(--color-accent)] inline-block" />
              <span>MyanmarPay</span>
            </Link>
            <span className="text-[var(--color-rule-2)]">/</span>
            <span className="text-sm text-[var(--color-ink-2)]">{merchant.businessName}</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/docs" className="cobalt-link text-sm">Integration docs</Link>
            <button onClick={logout} className="key key--sm">Sign out</button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-6 py-10 space-y-8">
        {/* Ruled Status Summary */}
        <div className="cut overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-rule)]">
            <div className="p-5">
              <div className="label-grotesk text-xs mb-1">Merchant ID</div>
              <div className="font-mono-code text-sm text-[var(--color-ink)]">{merchant.merchantId}</div>
            </div>
            <div className="p-5">
              <div className="label-grotesk text-xs mb-1">Account approval</div>
              <div className="text-sm font-medium flex items-center gap-2 text-[var(--color-ok)]">
                <span aria-hidden="true">✓</span>
                <span>{merchant.status}</span>
              </div>
            </div>
            <div className="p-5">
              <div className="label-grotesk text-xs mb-1">Shop status</div>
              <div
                className={`text-sm font-medium flex items-center gap-2 ${
                  isActive ? 'text-[var(--color-ok)]' : 'text-[var(--color-warn)]'
                }`}
              >
                <span aria-hidden="true">{isActive ? '●' : '○'}</span>
                <span>{isActive ? 'Active' : 'Inactive (URLs unverified)'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Graphite API Key Panel when Active */}
        {isActive && (
          <div className="graphite rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-mono-code muted mb-1">x-api-key · Live shop credential</div>
              <code className="font-mono-code text-sm token break-all">{merchant.apiKey}</code>
            </div>
            <button type="button" onClick={copyApiKey} className="key key--sm shrink-0">
              {copied ? 'Copied' : 'Copy key'}
            </button>
          </div>
        )}

        {msg && (
          <div className="p-3.5 cut-sm border-[var(--color-ok)] text-[var(--color-ok)] text-xs flex items-center gap-2">
            <span aria-hidden="true">✓</span>
            <span>{msg}</span>
          </div>
        )}
        {err && (
          <div className="p-3.5 cut-sm border-[var(--color-err)] text-[var(--color-err)] text-xs flex items-center gap-2">
            <span aria-hidden="true">✕</span>
            <span>{err}</span>
          </div>
        )}

        {/* URL Configuration Form */}
        <div className="cut p-6 sm:p-8">
          <h2 className="text-xl mb-1.5">Shop and callback URLs</h2>
          <p className="text-sm text-[var(--color-muted)] mb-6">
            Save your endpoints, then run URL verification to activate your shop and unlock API sessions.
          </p>

          <form onSubmit={saveUrls} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="shopUrl" className="block label-grotesk text-xs mb-1.5">Shop URL</label>
                <input
                  id="shopUrl"
                  type="url"
                  required
                  value={urls.shopUrl}
                  onChange={(e) => setUrls({ ...urls, shopUrl: e.target.value })}
                  className="field-input font-mono-code text-sm"
                />
              </div>
              <div>
                <label htmlFor="webhookUrl" className="block label-grotesk text-xs mb-1.5">Webhook URL</label>
                <input
                  id="webhookUrl"
                  type="url"
                  required
                  value={urls.webhookUrl}
                  onChange={(e) => setUrls({ ...urls, webhookUrl: e.target.value })}
                  className="field-input font-mono-code text-sm"
                />
              </div>
              <div>
                <label htmlFor="successUrl" className="block label-grotesk text-xs mb-1.5">Success redirect URL</label>
                <input
                  id="successUrl"
                  type="url"
                  required
                  value={urls.successUrl}
                  onChange={(e) => setUrls({ ...urls, successUrl: e.target.value })}
                  className="field-input font-mono-code text-sm"
                />
              </div>
              <div>
                <label htmlFor="cancelUrl" className="block label-grotesk text-xs mb-1.5">Cancel redirect URL</label>
                <input
                  id="cancelUrl"
                  type="url"
                  required
                  value={urls.cancelUrl}
                  onChange={(e) => setUrls({ ...urls, cancelUrl: e.target.value })}
                  className="field-input font-mono-code text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[var(--color-rule)]">
              <button type="submit" className="key">
                Save URLs
              </button>
              <button type="button" onClick={verifyUrls} className="key key--primary">
                Verify URLs &amp; activate shop
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
