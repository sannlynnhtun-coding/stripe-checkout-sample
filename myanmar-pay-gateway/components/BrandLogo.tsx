import Link from 'next/link';

interface BrandLogoProps {
  label?: string;
}

export default function BrandLogo({ label = 'MyanmarPay Gateway' }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className="font-display font-semibold text-base tracking-tight text-[var(--color-ink)] inline-flex items-center gap-2.5"
    >
      <img
        src="/logo.svg"
        alt="MyanmarPay Gateway logo"
        width={28}
        height={28}
        className="w-7 h-7 shrink-0"
      />
      <span>{label}</span>
    </Link>
  );
}
