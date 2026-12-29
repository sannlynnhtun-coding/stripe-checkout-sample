import Link from 'next/link';
import AsciiField from '@/components/AsciiField';

const ENDPOINTS = [
  {
    method: 'POST',
    path: '/api/auth/register',
    role: 'Merchant',
    detail: 'Creates merchant record with status Pending and shopStatus Inactive.',
    highlight: false,
  },
  {
    method: 'POST',
    path: '/api/admin/merchants',
    role: 'Admin',
    detail: 'Approves or rejects Pending merchant applications.',
    highlight: false,
  },
  {
    method: 'POST',
    path: '/api/merchant/urls/verify',
    role: 'Merchant',
    detail: 'Verifies callback and webhook URLs, switching shopStatus to Active.',
    highlight: false,
  },
  {
    method: 'POST',
    path: '/api/v1/payments/sessions',
    role: 'Active Shop',
    detail: 'Creates hosted payment session for KBZPay, AYA Pay, WavePay, uabPay, and Myanmar banks.',
    highlight: true,
  },
  {
    method: 'POST',
    path: '/api/v1/payments/:id',
    role: 'Checkout',
    detail: 'Issues 6-digit OTP, verifies code, dispatches payment.completed webhook.',
    highlight: false,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-display font-semibold text-base tracking-tight text-[var(--color-ink)] flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 bg-[var(--color-accent)] inline-block" />
            <span>MyanmarPay Gateway</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/docs" className="cobalt-link">Docs</Link>
            <Link href="/register" className="cobalt-link">Register</Link>
            <Link href="/login" className="key key--sm">Sign in</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero with Cobalt ASCII Field */}
        <section className="relative border-b border-[var(--color-rule)] overflow-hidden">
          <AsciiField />
          <div className="relative max-w-6xl mx-auto px-6 py-20 sm:py-28">
            <div className="max-w-2xl">
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-5">
                Myanmar wallet and bank payments, gated by verified shops.
              </h1>
              <p className="text-base sm:text-lg text-[var(--color-ink-2)] leading-relaxed mb-8">
                Register a merchant account, pass admin approval, verify your shop and webhook URLs, then accept KBZPay, AYA Pay, WavePay, uabPay, CB Pay, MAB, and Yoma Bank with 2-step OTP verification.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/register" className="key key--primary">
                  Register merchant
                </Link>
                <Link href="/login" className="key">
                  Merchant &amp; admin sign in
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Ruled Onboarding Sequence */}
        <section className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
          <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="cut p-6">
              <div className="font-mono-code text-xs text-[var(--color-accent)] mb-2">01 / REGISTER</div>
              <h3 className="text-lg mb-2">Pending application</h3>
              <p className="text-sm text-[var(--color-ink-2)] leading-relaxed">
                Merchants submit business details and phone. Account starts in <span className="font-mono-code text-xs">Pending</span> and cannot sign in yet.
              </p>
            </div>
            <div className="cut p-6">
              <div className="font-mono-code text-xs text-[var(--color-accent)] mb-2">02 / APPROVE &amp; VERIFY</div>
              <h3 className="text-lg mb-2">URL verification gate</h3>
              <p className="text-sm text-[var(--color-ink-2)] leading-relaxed">
                Admin approves login access. Merchant adds shop, success, cancel, and webhook URLs and verifies them to unlock the live API key.
              </p>
            </div>
            <div className="cut p-6">
              <div className="font-mono-code text-xs text-[var(--color-accent)] mb-2">03 / COLLECT</div>
              <h3 className="text-lg mb-2">Hosted OTP checkout</h3>
              <p className="text-sm text-[var(--color-ink-2)] leading-relaxed">
                Active shops create sessions over HTTPS, send customers through wallet selection and 6-digit OTP, and receive signed webhooks.
              </p>
            </div>
          </div>
        </section>

        {/* Ruled API Ledger */}
        <section className="max-w-6xl mx-auto px-6 py-14">
          <div className="mb-6">
            <h2 className="text-2xl mb-1.5">Gateway endpoints</h2>
            <p className="text-sm text-[var(--color-muted)]">
              Every onboarding state and payment session is persisted to Google Sheets.
            </p>
          </div>

          <div className="cut overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                    <th className="py-3 px-4 label-grotesk text-xs font-medium">Method</th>
                    <th className="py-3 px-4 label-grotesk text-xs font-medium">Endpoint</th>
                    <th className="py-3 px-4 label-grotesk text-xs font-medium">Actor</th>
                    <th className="py-3 px-4 label-grotesk text-xs font-medium">Behavior</th>
                  </tr>
                </thead>
                <tbody>
                  {ENDPOINTS.map((ep) => (
                    <tr
                      key={ep.path}
                      className={`border-b border-[var(--color-rule)] last:border-b-0 ${
                        ep.highlight ? 'bg-[var(--color-accent-wash)]' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-mono-code text-xs font-medium text-[var(--color-accent-deep)]">
                        {ep.method}
                      </td>
                      <td className="py-3 px-4 font-mono-code text-xs text-[var(--color-ink)]">
                        {ep.path}
                      </td>
                      <td className="py-3 px-4 text-xs text-[var(--color-muted)]">{ep.role}</td>
                      <td className="py-3 px-4 text-sm text-[var(--color-ink-2)]">{ep.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Graphite Code Band */}
        <section className="border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] py-14">
          <div className="max-w-6xl mx-auto px-6">
            <div className="mb-5">
              <h2 className="text-2xl mb-1.5">Create a payment session</h2>
              <p className="text-sm text-[var(--color-muted)]">
                Requires an <span className="font-mono-code text-xs">x-api-key</span> from a merchant whose status is Approved and shopStatus is Active.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="graphite rounded-lg overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] text-xs font-mono-code muted">
                  Request · POST /api/v1/payments/sessions
                </div>
                <pre className="p-5 text-xs sm:text-sm font-mono-code overflow-x-auto leading-relaxed">
{`curl -X POST https://myanmar-pay-gateway.vercel.app/api/v1/payments/sessions \\
  -H `}<span className="token">{`"Content-Type: application/json"`}</span>{` \\
  -H `}<span className="token">{`"x-api-key: mmp_live_..."`}</span>{` \\
  -d `}<span className="token">{`'{"productName":"Pro Monthly","amount":19000,"currency":"MMK"}'`}</span>
                </pre>
              </div>

              <div className="graphite rounded-lg overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] text-xs font-mono-code muted">
                  Response · 200 OK
                </div>
                <pre className="p-5 text-xs sm:text-sm font-mono-code overflow-x-auto leading-relaxed">
{`{
  `}<span className="token">{`"id"`}</span>{`: "mm_pay_9c4e1a...",
  `}<span className="token">{`"url"`}</span>{`: "https://myanmar-pay-gateway.vercel.app/pay/mm_pay_9c4e1a..."
}`}
                </pre>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper)] py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--color-muted)]">
          <span>MyanmarPay Gateway</span>
          <span className="font-mono-code">KBZPay · AYA Pay · WavePay · uabPay · CB Pay · MAB · Yoma</span>
        </div>
      </footer>
    </div>
  );
}
