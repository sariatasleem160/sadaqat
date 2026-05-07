import "./globals.css";
import { Suspense } from "react";
import { Inter, Instrument_Serif } from "next/font/google";
import Navbar from "./components/Navbar";
import FooterGate from "./components/FooterGate";
import SessionProvider from "./components/SessionProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
  weight: ["400"],
  style: ["normal", "italic"],
});

export const metadata = {
  title: "Sadaqat — Verify content with grounded AI",
  description:
    "Sadaqat helps you tell what's real from what's not. AI-powered verification with clear, source-grounded explanations — never invented evidence.",
  metadataBase: new URL("http://localhost:3000"),
  openGraph: {
    title: "Sadaqat — Verify content with grounded AI",
    description:
      "Verdict, confidence, and the reasons behind it. Source-grounded verification you can trust.",
    type: "website",
  },
};

const NavbarSkeleton = () => (
  <nav
    className="sticky top-0 z-50 w-full border-b border-default bg-app/80 backdrop-blur"
    style={{ height: "var(--nav-h)" }}
  >
    <div className="container-page flex h-full items-center justify-between">
      <div className="h-7 w-28 rounded bg-surface-2 animate-pulse" />
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-full bg-surface-2 animate-pulse" />
        <div className="h-8 w-20 rounded-md bg-surface-2 animate-pulse" />
      </div>
    </div>
  </nav>
);

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${instrument.variable}`}>
      <head>
        {/* Theme bootstrapper — runs before paint to avoid flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(!t)t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-app text-base-fg antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg focus:border focus:border-default"
        >
          Skip to content
        </a>

        <SessionProvider>
          <Suspense fallback={<NavbarSkeleton />}>
            <Navbar />
          </Suspense>
          <main id="main">{children}</main>
          <FooterGate />
        </SessionProvider>
      </body>
    </html>
  );
}
