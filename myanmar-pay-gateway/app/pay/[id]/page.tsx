'use client';

import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';

const PROVIDERS = [
  { code: 'KBZPay', name: 'KBZPay', cat: 'Mobile Wallet' },
  { code: 'AYAPay', name: 'AYA Pay', cat: 'Mobile Wallet' },
  { code: 'WavePay', name: 'WavePay', cat: 'Mobile Wallet' },
  { code: 'uabPay', name: 'uabPay', cat: 'Mobile Wallet' },
  { code: 'CBPay', name: 'CB Pay', cat: 'Mobile Wallet' },
  { code: 'MABBank', name: 'MAB Bank', cat: 'Bank Transfer' },
  { code: 'YomaBank', name: 'Yoma Bank', cat: 'Bank Transfer' },
];

function PayContent() {
  const { id } = useParams<{ id: string }>();
  const [step, setStep] = useState<'select' | 'otp'>('select');
  const [provider, setProvider] = useState('KBZPay');
  const [phoneOrAccount, setPhoneOrAccount] = useState('09 790 123 456');
  const [otpCode, setOtpCode] = useState('');
  const [toastOtp, setToastOtp] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const res = await fetch(`/api/v1/payments/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'request-otp', provider, phoneOrAccount }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to generate OTP');
      return;
    }
    setToastOtp(data.otp);
    setStep('otp');
  }

  async function completePayment(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const res = await fetch(`/api/v1/payments/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'complete', otpCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Payment failed');
      return;
    }
    window.location.href = data.redirectUrl || '/';
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0b4ea2] text-xs font-bold mb-3">
          MYANMARPAY GATEWAY
        </span>

        {error && <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>}

        {step === 'select' ? (
          <form onSubmit={requestOtp} className="space-y-4">
            <h1 className="text-xl font-bold text-slate-900">Step 1: Select Wallet or Bank</h1>
            <div className="grid grid-cols-2 gap-2.5">
              {PROVIDERS.map((p) => (
                <label key={p.code} className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer has-[:checked]:border-[#0b4ea2] has-[:checked]:bg-blue-50/50">
                  <input type="radio" name="provider" value={p.code} checked={provider === p.code}
                         onChange={() => setProvider(p.code)} className="mt-1 accent-[#0b4ea2]" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.cat}</div>
                  </div>
                </label>
              ))}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Phone / Account</label>
              <input type="text" required value={phoneOrAccount} onChange={(e) => setPhoneOrAccount(e.target.value)}
                     className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-[#0b4ea2] text-white text-sm font-semibold">
              Continue to OTP Verification
            </button>
          </form>
        ) : (
          <form onSubmit={completePayment} className="space-y-4">
            <h1 className="text-xl font-bold text-slate-900">Step 2: OTP Verification</h1>
            <p className="text-xs text-slate-500">Paying via <strong>{provider}</strong> ({phoneOrAccount})</p>
            <input type="text" required maxLength={6} placeholder="000000" value={otpCode}
                   onChange={(e) => setOtpCode(e.target.value)}
                   className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-center text-lg font-bold tracking-widest" />
            <button type="submit" className="w-full py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold">
              Verify &amp; Pay
            </button>
          </form>
        )}
      </div>

      {toastOtp && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-center gap-3">
          <div>
            <div className="text-[11px] uppercase text-slate-400">MyanmarPay OTP</div>
            <div className="text-xl font-bold text-amber-400 tracking-widest">{toastOtp}</div>
          </div>
          <button onClick={() => setToastOtp(null)} className="text-slate-400 hover:text-white text-lg">&times;</button>
        </div>
      )}
    </div>
  );
}

export default function PayPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">Loading...</div>}>
      <PayContent />
    </Suspense>
  );
}
