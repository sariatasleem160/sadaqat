"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "./SessionProvider";
import {
  LayoutDashboard,
  UploadCloud,
  FileCheck2,
  MessageSquareText,
  Star,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const NAV = [
  { href: "/upload",             label: "Overview",  Icon: LayoutDashboard, group: "Main"     },
  { href: "/upload/content",     label: "Verify",    Icon: UploadCloud,     group: "Verify"   },
  { href: "/verificationResult", label: "Last result", Icon: FileCheck2,    group: "Verify"   },
  { href: "/chatbot",            label: "Assistant", Icon: MessageSquareText, group: "Tools"  },
  { href: "/feedback",           label: "Feedback",  Icon: Star,            group: "Tools"    },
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

  useEffect(() => setSidebarOpen(false), [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((v) => {
      try {
        localStorage.setItem("user-sidebar-collapsed", (!v).toString());
      } catch (_) {}
      return !v;
    });
  };

  const isActive = (href) =>
    href === "/upload"
      ? pathname === href
      : pathname === href || pathname.startsWith(href + "/");

  const avatar = user?.username?.[0]?.toUpperCase() || "U";
  const currentLabel = NAV.find((n) => isActive(n.href))?.label || "Dashboard";

  const NavLinks = ({ mini = false, onSelect }) => {
    const groups = [...new Set(NAV.map((n) => n.group))];
    return (
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-3" aria-label="Dashboard">
        {groups.map((group) => (
          <div key={group} className="space-y-0.5">
            {!mini && (
              <p className="px-3 pt-2 pb-1 text-[10px] font-semibold tracking-wider uppercase text-subtle-fg">
                {group}
              </p>
            )}
            {NAV.filter((n) => n.group === group).map(({ href, label, Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onSelect}
                  title={mini ? label : undefined}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    mini ? "justify-center" : ""
                  } ${
                    active
                      ? "bg-surface-2 text-base-fg"
                      : "text-muted-fg hover:bg-surface-2 hover:text-base-fg"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!mini && <span>{label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    );
  };

  const SidebarHeader = ({ mini = false }) => (
    <div
      className={`border-b border-default ${
        mini ? "px-2 py-3" : "px-4 py-4"
      } flex items-center ${mini ? "justify-center" : "justify-between"} gap-3`}
    >
      <div className={`flex items-center gap-3 ${mini ? "" : "min-w-0"}`}>
        <div
          className="h-9 w-9 rounded-md flex items-center justify-center text-sm font-semibold text-base-fg shrink-0"
          style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
        >
          {avatar}
        </div>
        {!mini && (
          <div className="min-w-0">
            <p className="text-sm font-medium text-base-fg truncate">
              {user?.username || "User"}
            </p>
            <p className="text-xs text-subtle-fg truncate">
              {user?.email || "Signed in"}
            </p>
          </div>
        )}
      </div>
      {!mini && (
        <button
          onClick={toggleCollapsed}
          className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg hover:bg-surface-2 transition-colors"
          aria-label="Collapse sidebar"
          title="Collapse"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      )}
      {mini && (
        <button
          onClick={toggleCollapsed}
          className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg hover:bg-surface-2 transition-colors"
          aria-label="Expand sidebar"
          title="Expand"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-var(--nav-h))]">
      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0"
            style={{ background: "var(--overlay)" }}
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-72 border-r border-default bg-surface flex flex-col shadow-xl">
            <SidebarHeader />
            <NavLinks onSelect={() => setSidebarOpen(false)} />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col flex-shrink-0 border-r border-default bg-surface sticky top-[var(--nav-h)] h-[calc(100vh-var(--nav-h))] overflow-hidden transition-all ${
          collapsed ? "w-[64px]" : "w-[240px]"
        }`}
      >
        <SidebarHeader mini={collapsed} />
        <NavLinks mini={collapsed} />
      </aside>

      {/* Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="lg:hidden sticky top-[var(--nav-h)] z-20 border-b border-default bg-app/90 backdrop-blur px-4 py-2.5 flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg hover:bg-surface-2"
            aria-label="Open sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-sm font-medium text-base-fg">{currentLabel}</span>
        </div>

        {children}
      </div>
    </div>
  );
}
