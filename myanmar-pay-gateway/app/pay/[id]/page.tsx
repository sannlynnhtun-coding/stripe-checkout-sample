'use client';

import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const PROVIDERS = [
  { code: 'KBZPay', name: 'KBZPay', cat: 'Wallet' },
  { code: 'AYAPay', name: 'AYA Pay', cat: 'Wallet' },
  { code: 'WavePay', name: 'WavePay', cat: 'Wallet' },
  { code: 'uabPay', name: 'uabPay', cat: 'Wallet' },
  { code: 'CBPay', name: 'CB Pay', cat: 'Wallet' },
  { code: 'MABBank', name: 'MAB Bank', cat: 'Bank' },
  { code: 'YomaBank', name: 'Yoma Bank', cat: 'Bank' },
];

function PayContent() {
  const { id } = useParams<{ id: string }>();
  const [step, setStep] = useState<'select' | 'otp'>('select');
  const [provider, setProvider] = useState('KBZPay');
  const [phoneOrAccount, setPhoneOrAccount] = useState('09 790 123 456');
  const [otpCode, setOtpCode] = useState('');
  const [toastOtp, setToastOtp] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch(`/api/v1/payments/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'request-otp', provider, phoneOrAccount }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Failed to generate OTP.');
      return;
    }
    setToastOtp(data.otp);
    setStep('otp');
  }

  async function completePayment(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch(`/api/v1/payments/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'complete', otpCode }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Payment verification failed.');
      return;
    }
    window.location.href = data.redirectUrl || '/';
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-display font-semibold text-base flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 bg-[var(--color-accent)] inline-block" />
            <span>MyanmarPay Checkout</span>
          </Link>
          <span className="font-mono-code text-xs text-[var(--color-muted)]">{id}</span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg cut p-8">
          {error && (
            <div className="mb-5 p-3.5 cut-sm border-[var(--color-err)] text-[var(--color-err)] text-xs flex items-center gap-2">
              <span aria-hidden="true">✕</span>
              <span>{error}</span>
            </div>
          )}

          {step === 'select' ? (
            <form onSubmit={requestOtp} className="space-y-6">
              <div>
                <h1 className="text-2xl mb-1">Select payment provider</h1>
                <p className="text-sm text-[var(--color-muted)]">
                  Step 1 of 2 · Choose a Myanmar wallet or bank to receive your verification OTP.
                </p>
              </div>

              {/* Sunken Key Tray */}
              <div className="p-2.5 rounded-lg bg-[var(--color-paper-3)] border border-[var(--color-rule)] grid grid-cols-2 gap-2">
                {PROVIDERS.map((p) => {
                  const selected = provider === p.code;
                  return (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => setProvider(p.code)}
                      className={`key justify-between text-left px-3.5 py-2.5 ${
                        selected ? 'key--pressed' : ''
                      }`}
                    >
                      <span className="text-sm font-medium">{p.name}</span>
                      <span className="text-xs text-[var(--color-muted)] font-normal">{p.cat}</span>
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="phoneOrAccount" className="block label-grotesk text-xs mb-1.5">
                  Phone number or bank account
                </label>
                <input
                  id="phoneOrAccount"
                  type="text"
                  required
                  value={phoneOrAccount}
                  onChange={(e) => setPhoneOrAccount(e.target.value)}
                  className="field-input font-mono-code"
                />
              </div>

              <button type="submit" disabled={loading} className="key key--primary w-full">
                {loading ? 'Generating OTP...' : 'Continue to OTP verification'}
              </button>
            </form>
          ) : (
            <form onSubmit={completePayment} className="space-y-6">
              <div>
                <h1 className="text-2xl mb-1">Verify 6-digit OTP</h1>
                <p className="text-sm text-[var(--color-muted)]">
                  Step 2 of 2 · Confirming via <strong className="text-[var(--color-ink)]">{provider}</strong>{' '}
                  (<span className="font-mono-code text-xs">{phoneOrAccount}</span>).
                </p>
              </div>

              <div>
                <label htmlFor="otpCode" className="block label-grotesk text-xs mb-1.5">
                  One-time passcode
                </label>
                <input
                  id="otpCode"
                  type="text"
                  required
                  maxLength={6}
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="field-input font-mono-code text-center text-2xl tracking-[0.35em]"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('select')}
                  className="key w-1/3"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="key key--primary w-2/3"
                >
                  {loading ? 'Verifying...' : 'Verify & pay'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      {toastOtp && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-5 right-5 z-50 graphite rounded-lg px-4 py-3.5 shadow-lg flex items-center gap-4"
        >
          <div>
            <div className="text-xs font-mono-code muted">MyanmarPay OTP</div>
            <div className="text-2xl font-mono-code token font-medium tracking-[0.2em]">
              {toastOtp}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setToastOtp(null)}
            aria-label="Dismiss OTP"
            className="muted hover:text-white text-lg leading-none"
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
}

export default function PayPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-[var(--color-muted)]">
          Loading checkout session...
        </div>
      }
    >
      <PayContent />
    </Suspense>
  );
}
