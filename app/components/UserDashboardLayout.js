"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "./SessionProvider";
import {
  HomeIcon,
  ArrowUpTrayIcon,
  DocumentCheckIcon,
  ChatBubbleLeftRightIcon,
  ChatBubbleBottomCenterTextIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";

const NAV_ITEMS = [
  { href: "/upload",             label: "Dashboard",  icon: HomeIcon,                          section: "Overview"     },
  { href: "/upload/content",     label: "Verify",     icon: ArrowUpTrayIcon,                   section: "Verification" },
  { href: "/verificationResult", label: "Results",    icon: DocumentCheckIcon,                 section: "Verification" },
  { href: "/chatbot",            label: "AI Chatbot", icon: ChatBubbleLeftRightIcon,            section: "Tools"        },
  { href: "/feedback",           label: "Feedback",   icon: ChatBubbleBottomCenterTextIcon,     section: "Tools"        },
];

export default function UserDashboardLayout({ children }) {
  const { user } = useSession();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem("user-sidebar-collapsed") === "true") setCollapsed(true);
    } catch (_) {}
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((v) => {
      try { localStorage.setItem("user-sidebar-collapsed", (!v).toString()); } catch (_) {}
      return !v;
    });
  };

  const isActive = (href) => {
    if (href === "/upload") return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  const avatar = user?.username?.[0]?.toUpperCase() || "U";
  const currentLabel = NAV_ITEMS.find((n) => isActive(n.href))?.label || "Dashboard";

  /* ── Shared nav link list ── */
  const NavLinks = ({ mini, onSelect }) => {
    const sections = [...new Set(NAV_ITEMS.map((n) => n.section))];
    return (
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {sections.map((section) => (
          <div key={section}>
            {!mini && (
              <p className="px-3 pt-3 pb-1 text-[10px] font-bold tracking-widest uppercase text-[color:var(--glass-muted)] opacity-60">
                {section}
              </p>
            )}
            {NAV_ITEMS.filter((n) => n.section === section).map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onSelect}
                  title={mini ? item.label : undefined}
                  className={`flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-semibold transition-all group
                    ${mini ? "justify-center" : ""}
                    ${active
                      ? "bg-gradient-to-r from-sky-400 to-cyan-400 text-white shadow-md shadow-sky-400/25"
                      : "text-[color:var(--glass-text)] hover:bg-sky-500/10 hover:text-sky-400"
                    }`}
                >
                  <item.icon className={`w-5 h-5 shrink-0 transition ${active ? "text-white" : "text-[color:var(--glass-muted)] group-hover:text-sky-400"}`} />
                  {!mini && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">

      {/* ── Mobile overlay ── */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="slide-in-left absolute left-0 top-0 h-full w-[240px] flex flex-col glass border-r border-[color:var(--glass-border)] shadow-2xl">
            {/* Mobile header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-sky-400/20 bg-gradient-to-br from-sky-500/10 to-cyan-400/5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-sky-400/30 ring-2 ring-sky-400/20 shrink-0">
                  {avatar}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[color:var(--glass-text)] truncate">{user?.username || "User"}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <p className="text-[10px] text-emerald-400 font-semibold truncate">Active · Free plan</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="rounded-xl p-1.5 hover:bg-white/10 text-[color:var(--glass-muted)] transition shrink-0"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <NavLinks mini={false} onSelect={() => setSidebarOpen(false)} />

            <div className="px-3 py-3 border-t border-[color:var(--glass-border)]">
              <div className="flex items-center gap-2 rounded-xl bg-sky-500/10 border border-sky-500/20 px-3 py-2">
                <SparklesIcon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <p className="text-[10px] text-sky-400 font-semibold">Sadaqat VerifyMe</p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ── Desktop sidebar ── */}
      <aside
        className={`hidden lg:flex flex-col flex-shrink-0 border-r border-[color:var(--glass-border)] sticky top-16 h-[calc(100vh-4rem)] overflow-hidden transition-all duration-300 bg-[color:var(--glass-bg)] backdrop-blur-xl ${collapsed ? "w-[70px]" : "w-[220px]"}`}
      >
        {/* Sidebar brand + toggle — gradient header */}
        <div className={`flex border-b border-sky-400/20 py-4 px-3 transition-all duration-300 bg-gradient-to-br from-sky-500/10 to-cyan-400/5 ${collapsed ? "flex-col items-center gap-2" : "items-center justify-between gap-2"}`}>
          <div className={`flex items-center ${collapsed ? "justify-center" : "gap-2.5 min-w-0"}`}>
            <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-sky-400/30 ring-2 ring-sky-400/20">
              {avatar}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-bold text-[color:var(--glass-text)] truncate">{user?.username || "User"}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <p className="text-[10px] text-emerald-400 font-semibold truncate">Active · Free plan</p>
                </div>
              </div>
            )}
          </div>
          <button
            onClick={toggleCollapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex-shrink-0 rounded-xl p-1.5 hover:bg-sky-400/20 hover:text-sky-400 text-[color:var(--glass-muted)] border border-[color:var(--glass-border)] hover:border-sky-400/40 transition-all"
          >
            {collapsed ? <ChevronRightIcon className="w-4 h-4" /> : <ChevronLeftIcon className="w-4 h-4" />}
          </button>
        </div>

        <NavLinks mini={collapsed} />

        {/* Brand footer */}
        {!collapsed && (
          <div className="px-3 py-3 border-t border-[color:var(--glass-border)]">
            <div className="flex items-center gap-2 rounded-xl bg-violet-500/10 border border-violet-500/20 px-3 py-2">
              <SparklesIcon className="w-3.5 h-3.5 text-violet-400 shrink-0" />
              <p className="text-[10px] text-violet-400 font-semibold truncate">Sadaqat VerifyMe</p>
            </div>
          </div>
        )}
      </aside>

      {/* ── Content area ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="lg:hidden glass border-b border-sky-400/15 sticky top-16 z-20 px-4 py-2.5 flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl p-2 hover:bg-sky-500/10 text-sky-400 transition"
          >
            <Bars3Icon className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold text-[color:var(--glass-text)]">{currentLabel}</span>
        </div>

        {children}
      </div>
    </div>
  );
}
