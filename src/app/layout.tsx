import type { Metadata } from "next";
import { Suspense } from "react";
import { IBM_Plex_Mono, Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getCurrentSession } from "@/lib/auth/session";

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans-loaded",
  subsets: ["latin"],
});

const serif = Source_Serif_4({
  variable: "--font-serif-loaded",
  subsets: ["latin"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono-loaded",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ORGX — Organizational Intelligence as a Service",
    template: "%s | ORGX",
  },
  description:
    "See what's broken. Design what comes next. An AI-native organizational diagnostic and operating-model intelligence platform for founders and leaders.",
};

async function HeaderWithSession() {
  const session = await getCurrentSession();
  return (
    <SiteHeader
      user={
        session ? { fullName: session.fullName, email: session.email } : null
      }
    />
  );
}

function HeaderFallback() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <span className="font-mono text-sm font-semibold tracking-widest uppercase px-2 py-0.5 border border-sky-300/40 text-white rounded-sm">
          ORGX
        </span>
      </div>
    </header>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Suspense fallback={<HeaderFallback />}>
          <HeaderWithSession />
        </Suspense>
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
