"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Moon, Sun, Menu, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "./SessionProvider";

export default function NavbarClient() {
  const { user, sessionChecked, logout } = useSession();
  const [theme, setTheme] = useState("light");
  const [showTick, setShowTick] = useState(true);
  const [tickCycle, setTickCycle] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Theme init — reads localStorage before first paint complement to the inline script
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const next = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(next === "dark" ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
  };

  // Tick ↔ brand name toggle
  useEffect(() => {
    const id = setInterval(() => setShowTick((p) => !p), 3000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (showTick) setTickCycle((c) => c + 1);
  }, [showTick]);

  const AnimatedTick = ({ className }) => (
    <svg key={tickCycle} className={className} width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" opacity="0.35" />
      <path d="M7.5 12.2l2.7 2.7L16.8 8.3" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  const handleLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  // Auth section — hidden until session check completes to prevent flash
  const AuthButtons = () => {
    if (!sessionChecked) {
      return <div className="h-8 w-20 rounded-full bg-gray-200/40 animate-pulse" />;
    }
    if (user) {
      return (
        <button onClick={handleLogout} className="bg-rose-500 text-white px-3 py-1 text-sm rounded-full">
          Logout
        </button>
      );
    }
    return (
      <>
        <Link href="/signup" className="glass px-3 py-1 text-sm rounded-full text-[color:var(--glass-text)]">
          Signup
        </Link>
        <Link href="/login" className="bg-violet-600 text-white px-3 py-1 text-sm rounded-full">
          Login
        </Link>
      </>
    );
  };

  return (
    <nav className="sticky top-0 z-50 w-full glass" style={{ boxShadow: "var(--nav-shadow)" }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">

          {/* Brand */}
          <Link href="/" className="flex items-center gap-2">
            <div className="relative h-9 w-[140px] flex items-center justify-center">
              <div className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${showTick ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"}`}>
                <AnimatedTick className="h-8 w-8 text-violet-600 tick-anim" />
              </div>
              <div className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${showTick ? "opacity-0 translate-y-1" : "opacity-100 translate-y-0"}`}>
                <div className="text-lg font-extrabold tracking-tight text-gradient text-center">Sadaqat</div>
              </div>
            </div>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1 rounded-full glass px-2 py-1">
            {(user?.role === "admin"
              ? [{ href: "/admin", label: "Admin Panel" }]
              : user
              ? [{ href: "/upload", label: "Dashboard" }]
              : [
                  { href: "/", label: "Home" },
                  { href: "/features", label: "Features" },
                  { href: "/working", label: "How it Works" },
                  { href: "/pricing", label: "Pricing" },
                  { href: "/contact", label: "Contact" },
                ]
            ).map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${isActive ? "bg-violet-600 text-white shadow-sm" : "text-[color:var(--glass-text)] hover:bg-white/10"}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <button onClick={() => setMobileMenuOpen((v) => !v)} className="md:hidden rounded-full glass p-2">
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
            <button onClick={toggleTheme} className="rounded-full glass p-2">
              {theme === "dark" ? <Sun /> : <Moon />}
            </button>
            <AuthButtons />
          </div>

        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 flex flex-col gap-2">
            {(user?.role === "admin"
              ? [{ href: "/admin", label: "Admin Panel" }]
              : user
              ? [{ href: "/upload", label: "Dashboard" }]
              : [
                  { href: "/", label: "Home" },
                  { href: "/features", label: "Features" },
                  { href: "/working", label: "How it Works" },
                  { href: "/pricing", label: "Pricing" },
                  { href: "/contact", label: "Contact" },
                ]
            ).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${pathname === link.href ? "bg-violet-600 text-white" : "text-[color:var(--glass-text)] hover:bg-white/10"}`}
              >
                {link.label}
              </Link>
            ))}
            {sessionChecked && (
              user ? (
                <button onClick={handleLogout} className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white text-left">
                  Logout
                </button>
              ) : (
                <>
                  <Link href="/signup" className="rounded-xl glass px-4 py-2 text-sm font-semibold text-[color:var(--glass-text)]">Signup</Link>
                  <Link href="/login" className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white">Login</Link>
                </>
              )
            )}
          </div>
        )}

      </div>
    </nav>
  );
}
