import Link from 'next/link';

const STATUS_CODES = [
  { code: '200', meaning: 'Request succeeded (session created, OTP issued, or payment completed).' },
  { code: '400', meaning: 'Missing required fields (productName, amount) or invalid 6-digit OTP.' },
  { code: '401', meaning: 'Missing or invalid x-api-key header.' },
  { code: '403', meaning: 'Merchant is not Approved or shopStatus is Inactive (verify URLs first).' },
  { code: '404', meaning: 'Payment session ID not found.' },
];

const PROVIDERS = [
  { code: 'KBZPay', name: 'KBZPay', type: 'Mobile Wallet' },
  { code: 'AYAPay', name: 'AYA Pay', type: 'Mobile Wallet' },
  { code: 'WavePay', name: 'WavePay', type: 'Mobile Wallet' },
  { code: 'uabPay', name: 'uabPay', type: 'Mobile Wallet' },
  { code: 'CBPay', name: 'CB Pay', type: 'Mobile Wallet' },
  { code: 'MABBank', name: 'MAB Bank', type: 'Bank Transfer' },
  { code: 'YomaBank', name: 'Yoma Bank', type: 'Bank Transfer' },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-display font-semibold text-base flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 bg-[var(--color-accent)] inline-block" />
              <span>MyanmarPay Gateway</span>
            </Link>
            <span className="text-[var(--color-rule-2)]">/</span>
            <span className="text-sm text-[var(--color-ink-2)]">Integration docs</span>
          </div>
          <nav className="flex items-center gap-5 text-sm">
            <Link href="/register" className="cobalt-link">Register</Link>
            <Link href="/login" className="key key--sm">Sign in</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-6 py-12 space-y-12">
        {/* Intro */}
        <section className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-semibold mb-3">Integration guide</h1>
          <p className="text-base text-[var(--color-ink-2)] leading-relaxed">
            Connect any e-commerce storefront (ASP.NET Core, Next.js, Node.js, or mobile backend) to MyanmarPay Gateway. Base URL:{' '}
            <code className="font-mono-code text-sm text-[var(--color-accent-deep)]">
              https://myanmar-pay-gateway.vercel.app
            </code>
          </p>
        </section>

        {/* Prerequisites */}
        <section className="cut p-6 sm:p-8">
          <h2 className="text-xl mb-4">1. Merchant prerequisites</h2>
          <ol className="space-y-2.5 text-sm text-[var(--color-ink-2)] list-decimal list-inside">
            <li>
              Register a merchant account at{' '}
              <Link href="/register" className="cobalt-link font-mono-code text-xs">/register</Link>{' '}
              (initial status: <span className="font-mono-code text-xs">Pending</span>).
            </li>
            <li>
              Wait for Gateway Admin approval (<span className="font-mono-code text-xs">status: Approved</span>).
            </li>
            <li>
              Sign in at{' '}
              <Link href="/login" className="cobalt-link font-mono-code text-xs">/login</Link>, save your{' '}
              <span className="font-mono-code text-xs">shopUrl</span>,{' '}
              <span className="font-mono-code text-xs">successUrl</span>,{' '}
              <span className="font-mono-code text-xs">cancelUrl</span>, and{' '}
              <span className="font-mono-code text-xs">webhookUrl</span>, then click{' '}
              <strong>Verify URLs &amp; activate shop</strong>.
            </li>
            <li>
              Copy your live <span className="font-mono-code text-xs">x-api-key</span> from the Merchant Portal.
            </li>
          </ol>
        </section>

        {/* Step 2: Create Session */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl mb-1">2. Create a payment session</h2>
            <p className="text-sm text-[var(--color-muted)]">
              Call <code className="font-mono-code text-xs">POST /api/v1/payments/sessions</code> from your backend server, then redirect the customer to the returned <code className="font-mono-code text-xs">url</code>.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="graphite rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] text-xs font-mono-code muted">
                cURL · POST /api/v1/payments/sessions
              </div>
              <pre className="p-5 text-xs font-mono-code overflow-x-auto leading-relaxed">
{`curl -X POST https://myanmar-pay-gateway.vercel.app/api/v1/payments/sessions \\
  -H `}<span className="token">{`"Content-Type: application/json"`}</span>{` \\
  -H `}<span className="token">{`"x-api-key: mmp_live_YOUR_API_KEY"`}</span>{` \\
  -d '{
    `}<span className="token">{`"productName"`}</span>{`: "Developer License",
    `}<span className="token">{`"amount"`}</span>{`: 49000,
    `}<span className="token">{`"currency"`}</span>{`: "MMK"
  }'`}
              </pre>
            </div>

            <div className="graphite rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] text-xs font-mono-code muted">
                Response · 200 OK
              </div>
              <pre className="p-5 text-xs font-mono-code overflow-x-auto leading-relaxed">
{`{
  `}<span className="token">{`"id"`}</span>{`: "mm_pay_8a3c4e1f...",
  `}<span className="token">{`"url"`}</span>{`: "https://myanmar-pay-gateway.vercel.app/pay/mm_pay_8a3c4e1f..."
}`}
              </pre>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="graphite rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] text-xs font-mono-code muted">
                C# / ASP.NET Core (HttpClient)
              </div>
              <pre className="p-5 text-xs font-mono-code overflow-x-auto leading-relaxed">
{`var req = new HttpRequestMessage(
    HttpMethod.Post,
    "https://myanmar-pay-gateway.vercel.app/api/v1/payments/sessions");

req.Headers.Add(`}<span className="token">{`"x-api-key"`}</span>{`, config["MyanmarPay:ApiKey"]);
req.Content = JsonContent.Create(new
{
    productName = "Developer License",
    amount = 49000,
    currency = "MMK"
});

var res = await httpClient.SendAsync(req);
var session = await res.Content.ReadFromJsonAsync<SessionDto>();
return Redirect(session!.Url);`}
              </pre>
            </div>

            <div className="graphite rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] text-xs font-mono-code muted">
                JavaScript / Next.js (fetch)
              </div>
              <pre className="p-5 text-xs font-mono-code overflow-x-auto leading-relaxed">
{`const res = await fetch(
  'https://myanmar-pay-gateway.vercel.app/api/v1/payments/sessions',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      `}<span className="token">{`'x-api-key'`}</span>{`: process.env.MYANMARPAY_API_KEY!,
    },
    body: JSON.stringify({
      productName: 'Developer License',
      amount: 49000,
      currency: 'MMK',
    }),
  }
);
const { url } = await res.json();`}
              </pre>
            </div>
          </div>
        </section>

        {/* Step 3: Webhook */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl mb-1">3. Handle the webhook event</h2>
            <p className="text-sm text-[var(--color-muted)]">
              After the customer verifies their 6-digit OTP on <code className="font-mono-code text-xs">/pay/:id</code>, MyanmarPay sends a <code className="font-mono-code text-xs">POST</code> request to your verified <code className="font-mono-code text-xs">webhookUrl</code> and redirects the browser to <code className="font-mono-code text-xs">successUrl?session_id=...</code>.
            </p>
          </div>

          <div className="graphite rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] text-xs font-mono-code muted">
              Webhook payload · payment.completed
            </div>
            <pre className="p-5 text-xs font-mono-code overflow-x-auto leading-relaxed">
{`{
  `}<span className="token">{`"id"`}</span>{`: "mmp_evt_4b9a1f2c...",
  `}<span className="token">{`"type"`}</span>{`: "payment.completed",
  `}<span className="token">{`"data"`}</span>{`: {
    `}<span className="token">{`"object"`}</span>{`: {
      "sessionId": "mm_pay_8a3c4e1f...",
      "merchantId": "mch_e72ea540c10a",
      "productName": "Developer License",
      "amount": 49000,
      "currency": "MMK",
      "provider": "KBZPay",
      "phoneOrAccount": "09 790 123 456",
      "status": "complete",
      "transactionRef": "MMTX-4F92A1B8C3D0"
    }
  }
}`}
            </pre>
          </div>
        </section>

        {/* Providers & Status Codes */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h2 className="text-xl mb-3">Supported providers</h2>
            <div className="cut overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                    <th className="py-2.5 px-4 label-grotesk text-xs font-medium">Code</th>
                    <th className="py-2.5 px-4 label-grotesk text-xs font-medium">Provider</th>
                    <th className="py-2.5 px-4 label-grotesk text-xs font-medium">Channel</th>
                  </tr>
                </thead>
                <tbody>
                  {PROVIDERS.map((p) => (
                    <tr key={p.code} className="border-b border-[var(--color-rule)] last:border-b-0">
                      <td className="py-2.5 px-4 font-mono-code text-xs text-[var(--color-accent-deep)]">{p.code}</td>
                      <td className="py-2.5 px-4 font-medium">{p.name}</td>
                      <td className="py-2.5 px-4 text-xs text-[var(--color-muted)]">{p.type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="text-xl mb-3">HTTP status codes</h2>
            <div className="cut overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                    <th className="py-2.5 px-4 label-grotesk text-xs font-medium">Status</th>
                    <th className="py-2.5 px-4 label-grotesk text-xs font-medium">Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {STATUS_CODES.map((s) => (
                    <tr key={s.code} className="border-b border-[var(--color-rule)] last:border-b-0">
                      <td className="py-2.5 px-4 font-mono-code text-xs font-medium text-[var(--color-ink)]">{s.code}</td>
                      <td className="py-2.5 px-4 text-xs text-[var(--color-ink-2)]">{s.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
