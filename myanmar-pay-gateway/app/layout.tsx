import type { Metadata } from 'next';
import './globals.css';

const SITE_URL = 'https://myanmar-pay-gateway.vercel.app';
const TITLE = 'MyanmarPay Gateway — Myanmar Wallet & Bank Payment API';
const DESCRIPTION =
  'Merchant onboarding, callback URL verification, and hosted 2-step OTP checkout for KBZPay, AYA Pay, WavePay, uabPay, CB Pay, MAB, and Yoma Bank.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: '%s · MyanmarPay Gateway',
  },
  description: DESCRIPTION,
  keywords: [
    'MyanmarPay',
    'Myanmar Payment Gateway',
    'KBZPay API',
    'WavePay API',
    'AYA Pay',
    'uabPay',
    'CB Pay',
    'Myanmar E-Commerce Payments',
  ],
  authors: [{ name: 'MyanmarPay Gateway' }],
  icons: {
    icon: '/logo.svg',
    shortcut: '/logo.svg',
    apple: '/logo.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'MyanmarPay Gateway',
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'MyanmarPay Gateway — Myanmar Wallet & Bank Payment API',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/twitter-image'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600&family=IBM+Plex+Sans:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
