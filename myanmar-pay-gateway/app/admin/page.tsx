'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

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
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="font-bold">MyanmarPay Admin Portal</span>
          <button onClick={logout} className="text-xs bg-slate-700 px-3 py-1.5 rounded-lg">Logout</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Merchant Applications</h1>

        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Account Status</th>
                  <th className="px-4 py-3">Shop Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {merchants.map((m) => (
                  <tr key={m.merchantId}>
                    <td className="px-4 py-3 font-medium">{m.businessName}</td>
                    <td className="px-4 py-3 text-slate-600">{m.email}</td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100">{m.status}</span>
                    </td>
                    <td className="px-4 py-3">{m.shopStatus}</td>
                    <td className="px-4 py-3 flex gap-2">
                      {m.status === 'Pending' && (
                        <>
                          <button onClick={() => handleAction(m.merchantId, 'approve')}
                                  className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
                            Approve
                          </button>
                          <button onClick={() => handleAction(m.merchantId, 'reject')}
                                  className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold">
                            Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
