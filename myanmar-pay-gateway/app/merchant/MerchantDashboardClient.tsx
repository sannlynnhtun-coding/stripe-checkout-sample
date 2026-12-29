'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-[#0b4ea2] text-white">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="font-bold">Merchant Portal &middot; {merchant.businessName}</span>
          <button onClick={logout} className="text-xs bg-blue-800 px-3 py-1.5 rounded-lg">Logout</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500">Shop Status</div>
            <div className="text-lg font-bold text-slate-900">
              {merchant.shopStatus === 'Active' ? 'Active (Ready to Accept Payments)' : 'Inactive (URL Verification Required)'}
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${merchant.shopStatus === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
            {merchant.shopStatus}
          </span>
        </div>

        {merchant.shopStatus === 'Active' && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6">
            <div className="text-xs font-semibold text-emerald-800 uppercase mb-1">Your Live API Key</div>
            <code className="text-sm font-mono text-emerald-950 break-all">{merchant.apiKey}</code>
          </div>
        )}

        {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">{msg}</div>}
        {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{err}</div>}

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-1">Shop &amp; Callback URLs</h2>
          <p className="text-xs text-slate-500 mb-5">Save your URLs and click Verify URLs to activate your shop.</p>

          <form onSubmit={saveUrls} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Shop URL</label>
              <input type="url" required value={urls.shopUrl} onChange={(e) => setUrls({ ...urls, shopUrl: e.target.value })}
                     className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Success URL</label>
              <input type="url" required value={urls.successUrl} onChange={(e) => setUrls({ ...urls, successUrl: e.target.value })}
                     className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Cancel URL</label>
              <input type="url" required value={urls.cancelUrl} onChange={(e) => setUrls({ ...urls, cancelUrl: e.target.value })}
                     className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Webhook URL</label>
              <input type="url" required value={urls.webhookUrl} onChange={(e) => setUrls({ ...urls, webhookUrl: e.target.value })}
                     className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#0b4ea2] text-white text-sm font-semibold">
                Save URLs
              </button>
              <button type="button" onClick={verifyUrls} className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold">
                Verify URLs &amp; Activate Shop
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
