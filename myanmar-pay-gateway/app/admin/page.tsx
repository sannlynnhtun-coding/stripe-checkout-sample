'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface AdminMerchant {
  merchantId: string;
  businessName: string;
  email: string;
  phone: string;
  status: string;
  shopStatus: string;
  urls: { shopUrl: string; verificationStatus: string } | null;
}

export default function AdminPage() {
  const router = useRouter();
  const [merchants, setMerchants] = useState<AdminMerchant[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch('/api/admin/merchants');
    if (res.status === 401) {
      router.push('/login');
      return;
    }
    const data = await res.json();
    setMerchants(data.merchants || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAction(merchantId: string, action: 'approve' | 'reject') {
    await fetch('/api/admin/merchants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ merchantId, action }),
    });
    load();
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-display font-semibold text-base flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 bg-[var(--color-accent)] inline-block" />
              <span>MyanmarPay</span>
            </Link>
            <span className="text-[var(--color-rule-2)]">/</span>
            <span className="text-sm text-[var(--color-ink-2)]">Admin console</span>
          </div>
          <button onClick={logout} className="key key--sm">Sign out</button>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-6 py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl mb-1">Merchant applications</h1>
            <p className="text-sm text-[var(--color-muted)]">
              Approve pending registrations to grant portal sign-in access.
            </p>
          </div>
          <div className="font-mono-code text-xs text-[var(--color-muted)]">
            {merchants.length} total
          </div>
        </div>

        {loading ? (
          <div className="cut p-8 text-sm text-[var(--color-muted)]">Loading merchant ledger...</div>
        ) : merchants.length === 0 ? (
          <div className="cut p-8 text-sm text-[var(--color-muted)]">No merchant applications recorded yet.</div>
        ) : (
          <div className="cut overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                    <th className="py-3 px-4 label-grotesk text-xs font-medium">Merchant</th>
                    <th className="py-3 px-4 label-grotesk text-xs font-medium">Email</th>
                    <th className="py-3 px-4 label-grotesk text-xs font-medium">Account</th>
                    <th className="py-3 px-4 label-grotesk text-xs font-medium">Shop</th>
                    <th className="py-3 px-4 label-grotesk text-xs font-medium">Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {merchants.map((m) => {
                    const isPending = m.status === 'Pending';
                    return (
                      <tr
                        key={m.merchantId}
                        className={`border-b border-[var(--color-rule)] last:border-b-0 ${
                          isPending ? 'bg-[var(--color-accent-wash)]' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[var(--color-ink)]">{m.businessName}</div>
                          <div className="font-mono-code text-xs text-[var(--color-muted)]">{m.merchantId}</div>
                        </td>
                        <td className="py-3.5 px-4 text-[var(--color-ink-2)]">{m.email}</td>
                        <td className="py-3.5 px-4 text-xs font-medium">
                          {m.status === 'Approved' && (
                            <span className="text-[var(--color-ok)] flex items-center gap-1.5">
                              <span aria-hidden="true">✓</span> Approved
                            </span>
                          )}
                          {m.status === 'Pending' && (
                            <span className="text-[var(--color-warn)] flex items-center gap-1.5">
                              <span aria-hidden="true">○</span> Pending
                            </span>
                          )}
                          {m.status === 'Rejected' && (
                            <span className="text-[var(--color-err)] flex items-center gap-1.5">
                              <span aria-hidden="true">✕</span> Rejected
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          <span
                            className={`flex items-center gap-1.5 font-medium ${
                              m.shopStatus === 'Active' ? 'text-[var(--color-ok)]' : 'text-[var(--color-muted)]'
                            }`}
                          >
                            <span aria-hidden="true">{m.shopStatus === 'Active' ? '●' : '○'}</span>
                            {m.shopStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {isPending ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleAction(m.merchantId, 'approve')}
                                className="key key--primary key--sm"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleAction(m.merchantId, 'reject')}
                                className="key key--sm"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-[var(--color-muted)]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
