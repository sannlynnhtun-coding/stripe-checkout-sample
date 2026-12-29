import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "MyanmarPay Gateway — Myanmar Payment Gateway for Merchants",
    template: "%s | MyanmarPay Gateway",
  },
  description:
    "Accept KBZPay, AYA Pay, WavePay, uabPay, CB Pay, and Myanmar Banks. Register your shop, get approved by Admin, verify your callback URLs, and start accepting payments.",
  keywords: [
    "MyanmarPay Gateway",
    "Myanmar Payment Gateway",
    "KBZPay",
    "AYA Pay",
    "WavePay",
    "uabPay",
    "CB Pay",
    "Merchant Payments",
  ],
  icons: {
    icon: "/logo.svg",
    shortcut: "/logo.svg",
    apple: "/logo.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "MyanmarPay Gateway",
    title: "MyanmarPay Gateway — Myanmar Payment Gateway for Merchants",
    description:
      "Accept KBZPay, AYA Pay, WavePay, uabPay, CB Pay, and Myanmar Banks in one unified merchant integration.",
  },
  twitter: {
    card: "summary_large_image",
    title: "MyanmarPay Gateway — Myanmar Payment Gateway for Merchants",
    description:
      "Accept KBZPay, AYA Pay, WavePay, uabPay, CB Pay, and Myanmar Banks in one unified merchant integration.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
