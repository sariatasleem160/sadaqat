"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Moon, Sun, Menu, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "./SessionProvider";
import Logo from "./Logo";

const MARKETING_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/working", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
];

export default function NavbarClient() {
  const { user, sessionChecked, logout } = useSession();
  const [theme, setTheme] = useState("light");
  const [mobileOpen, setMobileOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const next =
      saved ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(next === "dark" ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  const links =
    user?.role === "admin"
      ? [{ href: "/admin", label: "Admin" }]
      : user
      ? [
          { href: "/upload", label: "Dashboard" },
          { href: "/upload/content", label: "Verify" },
          { href: "/chatbot", label: "Assistant" },
        ]
      : MARKETING_LINKS;

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-default bg-app/80 backdrop-blur-md"
      style={{ height: "var(--nav-h)" }}
    >
      <div className="container-page flex h-full items-center justify-between gap-6">
        {/* Brand */}
        <Logo size="md" />

        {/* Desktop links */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "text-base-fg bg-surface-2"
                    : "text-muted-fg hover:text-base-fg hover:bg-surface-2"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right cluster */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg hover:bg-surface-2 transition-colors"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <AuthCluster
            sessionChecked={sessionChecked}
            user={user}
            onLogout={handleLogout}
          />

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile sheet */}
      {mobileOpen && (
        <div className="md:hidden border-t border-default bg-app">
          <div className="container-page py-4 flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-2 text-sm font-medium ${
                  isActive(link.href)
                    ? "bg-surface-2 text-base-fg"
                    : "text-muted-fg hover:text-base-fg hover:bg-surface-2"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="my-2 divider" />

            <button
              onClick={toggleTheme}
              className="flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-muted-fg hover:bg-surface-2 hover:text-base-fg"
            >
              <span>Theme</span>
              <span className="inline-flex items-center gap-2 text-xs text-subtle-fg">
                {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                {theme === "dark" ? "Dark" : "Light"}
              </span>
            </button>

            <div className="mt-2 flex flex-col gap-2">
              <AuthCluster
                sessionChecked={sessionChecked}
                user={user}
                onLogout={handleLogout}
                stacked
              />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function AuthCluster({ sessionChecked, user, onLogout, stacked = false }) {
  if (!sessionChecked) {
    return (
      <div
        className={`${stacked ? "h-9 w-full" : "h-8 w-20"} rounded-md bg-surface-2 animate-pulse`}
      />
    );
  }

  if (user) {
    return (
      <button
        onClick={onLogout}
        className={`btn btn-secondary btn-sm ${stacked ? "w-full justify-center" : ""}`}
      >
        Sign out
      </button>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${stacked ? "flex-col w-full" : ""}`}>
      <Link
        href="/login"
        className={`btn btn-ghost btn-sm ${stacked ? "w-full justify-center" : ""}`}
      >
        Sign in
      </Link>
      <Link
        href="/signup"
        className={`btn btn-primary btn-sm ${stacked ? "w-full justify-center" : ""}`}
      >
        Get started
      </Link>
    </div>
  );
}
