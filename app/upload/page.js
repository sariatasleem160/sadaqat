"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "../components/SessionProvider";
import {
  BarChart3,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Image as ImageIcon,
  Video as VideoIcon,
  ArrowUpRight,
  Sparkles,
  AlertTriangle,
} from "lucide-react";

const PLAN_LABELS = { free: "Free plan", standard: "Standard plan", premium: "Premium plan" };

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function QuotaInline({ quota }) {
  if (!quota) return <p className="text-xs text-subtle-fg mt-3">Loading quota…</p>;
  if (quota.limit === null)
    return (
      <p className="mt-3 text-xs text-base-fg flex items-center gap-2">
        <span className="badge-dot bg-success" /> Unlimited verifications
      </p>
    );

  const pct   = Math.min(100, Math.round((quota.used / quota.limit) * 100));
  const empty = quota.remaining === 0;
  const low   = quota.remaining <= 2 && !empty;
  const color = empty ? "var(--danger)" : low ? "var(--warning)" : "var(--accent)";

  return (
    <div className="mt-3 space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span style={{ color }}>
          {empty
            ? "Daily limit reached"
            : `${quota.remaining} of ${quota.limit} remaining today`}
        </span>
        {empty && (
          <Link href="/pricing" className="text-base-fg underline-offset-4 hover:underline">
            Upgrade
          </Link>
        )}
      </div>
      <div
        className="h-1 rounded-full overflow-hidden"
        style={{ background: "var(--surface-2)" }}
      >
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export default function UploadPage() {
  const { user } = useSession();
  const [stats, setStats]   = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [quota, setQuota]   = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/user/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (!cancelled && data) setStats(data); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoadingStats(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/user/quota")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (!cancelled && data) setQuota(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const plan = quota?.plan || "free";
  const planLabel = PLAN_LABELS[plan] || PLAN_LABELS.free;
  const total     = loadingStats ? "—" : stats?.stats?.total ?? 0;
  const completed = loadingStats ? "—" : stats?.stats?.completed ?? 0;
  const pending   = loadingStats ? "—" : stats?.stats?.pending ?? 0;
  const failed    = loadingStats ? "—" : stats?.stats?.failed ?? 0;

  return (
    <div className="px-6 lg:px-10 py-10 space-y-10">
      {/* Greeting */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm text-muted-fg">{getGreeting()},</p>
          <h1
            className="mt-1 font-serif text-4xl sm:text-5xl tracking-tight leading-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            {user?.username || "there"}.
          </h1>
          <p className="mt-3 text-muted-fg">
            Here&rsquo;s your verification overview for today.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="badge">{planLabel}</span>
          {plan === "free" && (
            <Link href="/pricing" className="btn btn-ghost btn-sm">
              Upgrade
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </header>

      {/* Stats */}
      <section>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-default border border-default rounded-xl overflow-hidden">
          {[
            { label: "Total",     value: total,     Icon: BarChart3 },
            { label: "Completed", value: completed, Icon: CheckCircle2 },
            { label: "Pending",   value: pending,   Icon: Clock },
            { label: "Failed",    value: failed,    Icon: XCircle },
          ].map(({ label, value, Icon }) => (
            <div
              key={label}
              className="bg-surface p-5 sm:p-6 flex items-start justify-between"
            >
              <div>
                <p className="text-xs uppercase tracking-wider font-medium text-subtle-fg">
                  {label}
                </p>
                <p
                  className="font-serif text-4xl sm:text-5xl tabular-nums leading-none mt-3"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {value}
                </p>
              </div>
              <Icon className="h-5 w-5 text-subtle-fg" />
            </div>
          ))}
        </div>
      </section>

      {/* Verify cards */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-base-fg">
              Start a verification
            </h2>
            <p className="text-sm text-muted-fg mt-1">
              Pick the type of content you want to verify.
            </p>
          </div>
          <Link href="/upload/content" className="btn btn-ghost btn-sm">
            All types
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-default border border-default rounded-xl overflow-hidden">
          {/* Text card with quota */}
          <Link
            href="/upload/content/text"
            className={`bg-surface p-6 hover:bg-surface-2 transition-colors flex flex-col`}
          >
            <div className="flex items-start justify-between">
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-default"
                style={{ background: "var(--surface-2)" }}
              >
                <FileText className="h-4 w-4" />
              </span>
              {quota?.remaining === 0 ? (
                <span className="badge badge-danger">
                  <AlertTriangle className="h-3 w-3" /> Limit reached
                </span>
              ) : (
                <span className="badge badge-success">Available</span>
              )}
            </div>
            <h3 className="mt-5 text-base font-semibold tracking-tight text-base-fg">
              Text verification
            </h3>
            <p className="mt-1 text-sm text-muted-fg">
              News articles, social posts, and short documents.
            </p>
            <QuotaInline quota={quota} />
            <div className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-medium text-base-fg">
              {quota?.remaining === 0 ? "Upgrade to continue" : "Verify text"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </div>
          </Link>

          {/* Image card */}
          <div className="bg-surface p-6 flex flex-col opacity-90">
            <div className="flex items-start justify-between">
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-default"
                style={{ background: "var(--surface-2)" }}
              >
                <ImageIcon className="h-4 w-4" />
              </span>
              <span className="badge">Coming soon</span>
            </div>
            <h3 className="mt-5 text-base font-semibold tracking-tight text-base-fg">
              Image verification
            </h3>
            <p className="mt-1 text-sm text-muted-fg">
              Detect AI-generated and manipulated photos.
            </p>
            <p className="mt-auto pt-5 text-sm text-subtle-fg">In development</p>
          </div>

          {/* Video card */}
          <div className="bg-surface p-6 flex flex-col opacity-90">
            <div className="flex items-start justify-between">
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-default"
                style={{ background: "var(--surface-2)" }}
              >
                <VideoIcon className="h-4 w-4" />
              </span>
              <span className="badge">Premium · soon</span>
            </div>
            <h3 className="mt-5 text-base font-semibold tracking-tight text-base-fg">
              Video verification
            </h3>
            <p className="mt-1 text-sm text-muted-fg">
              Spot deepfakes and manipulated footage.
            </p>
            <p className="mt-auto pt-5 text-sm text-subtle-fg">In development</p>
          </div>
        </div>
      </section>

      {/* Tip */}
      <section
        className="card card-padded flex items-start gap-4"
        style={{ background: "var(--surface-2)" }}
      >
        <span
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-default text-base-fg shrink-0"
          style={{ background: "var(--surface)" }}
        >
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-base-fg">Tip</p>
          <p className="mt-1 text-sm text-muted-fg leading-relaxed">
            After verifying, ask the{" "}
            <Link href="/chatbot" className="text-base-fg underline-offset-4 hover:underline">
              Sadaqat assistant
            </Link>{" "}
            to explain the result in plain language or ask follow-up questions about the topic.
          </p>
        </div>
      </section>
    </div>
  );
}
