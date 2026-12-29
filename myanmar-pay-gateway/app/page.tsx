import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-[#0b4ea2] text-white">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-bold">
            <img
              src="/logo.svg"
              alt="MyanmarPay Gateway logo"
              className="w-8 h-8 rounded-lg shadow-sm"
            />
            <span>MyanmarPay Gateway</span>
          </div>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/register" className="hover:text-blue-200">Register Merchant</Link>
            <Link href="/login" className="px-3.5 py-1.5 rounded-lg bg-white text-[#0b4ea2] font-semibold">Login</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-16">
        <div className="max-w-2xl">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-[#0b4ea2] text-xs font-bold uppercase mb-4">
            Next.js + Google Sheets DB
          </span>
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            Myanmar Payment Gateway for Merchants
          </h1>
          <p className="text-slate-600 text-lg mb-8">
            Accept KBZPay, AYA Pay, WavePay, uabPay, CB Pay, and Myanmar Banks. Register your shop, get approved by Admin, verify your callback URLs, and start accepting payments.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/register" className="px-5 py-3 rounded-xl bg-[#0b4ea2] hover:bg-[#093f84] text-white font-semibold text-sm">
              Register as Merchant
            </Link>
            <Link href="/login" className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold text-sm">
              Merchant / Admin Login
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
