"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "../components/SessionProvider";
import MotionProvider, { m } from "../components/MotionProvider";
import {
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  DocumentTextIcon,
  PhotoIcon,
  VideoCameraIcon,
  ArrowRightIcon,
  SparklesIcon,
  BoltIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const PLAN_LABELS = { free: "Free Plan", standard: "Standard Plan", premium: "Premium Plan" };
const PLAN_COLORS = {
  free:     "text-[color:var(--glass-text)]",
  standard: "text-sky-400",
  premium:  "text-violet-400",
};

/* Small quota bar shown inside the Text verification card */
function QuotaBar({ quota }) {
  if (!quota) return null;

  // Unlimited (premium / standard with null limit)
  if (quota.limit === null) {
    return (
      <div className="mt-3 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
        <p className="text-[10px] text-emerald-400 font-semibold">Unlimited verifications</p>
      </div>
    );
  }

  const pct     = Math.min(100, Math.round((quota.used / quota.limit) * 100));
  const isLow   = quota.remaining <= 2;
  const isEmpty = quota.remaining === 0;

  const barColor = isEmpty ? "bg-rose-500" : isLow ? "bg-amber-400" : "bg-emerald-400";
  const textColor = isEmpty ? "text-rose-400" : isLow ? "text-amber-400" : "text-emerald-400";

  return (
    <div className="mt-3 space-y-1.5">
      <div className="flex items-center justify-between">
        <p className={`text-[10px] font-semibold ${textColor}`}>
          {isEmpty
            ? "Daily limit reached"
            : `${quota.remaining} of ${quota.limit} verifications remaining today`}
        </p>
        {isEmpty && (
          <Link href="/pricing" className="text-[10px] font-bold text-violet-400 hover:text-violet-300 transition">
            Upgrade →
          </Link>
        )}
      </div>
      <div className="h-1 rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function UploadPage() {
  const { user } = useSession();
  const [userStats,    setUserStats]    = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [quota,        setQuota]        = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/user/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (!cancelled && data) setUserStats(data); })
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

  const plan      = quota?.plan || "free";
  const planLabel = PLAN_LABELS[plan] || "Free Plan";
  const planColor = PLAN_COLORS[plan] || PLAN_COLORS.free;

  return (
    <MotionProvider>
      <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto w-full">

        {/* Welcome header */}
        <m.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div>
            <p className="text-sm text-[color:var(--glass-muted)]">{getGreeting()},</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[color:var(--glass-text)] tracking-tight leading-tight">
              {user?.username || "User"} 👋
            </h1>
            <p className="mt-1 text-sm text-[color:var(--glass-muted)]">
              Here&apos;s your verification overview for today.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-2xl glass border border-[color:var(--glass-border)] px-4 py-2 shrink-0">
            <BoltIcon className="w-4 h-4 text-violet-500 shrink-0" />
            <span className={`text-xs font-bold ${planColor}`}>{planLabel}</span>
            {plan === "free" && (
              <Link href="/pricing" className="text-[10px] font-semibold text-violet-400 hover:text-violet-300 transition">
                Upgrade →
              </Link>
            )}
          </div>
        </m.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Total",     value: loadingStats ? "…" : userStats?.stats?.total     || 0, gradient: "from-blue-500 to-indigo-500",  icon: ChartBarIcon    },
            { label: "Pending",   value: loadingStats ? "…" : userStats?.stats?.pending   || 0, gradient: "from-amber-500 to-orange-500", icon: ClockIcon       },
            { label: "Completed", value: loadingStats ? "…" : userStats?.stats?.completed || 0, gradient: "from-emerald-500 to-teal-500", icon: CheckCircleIcon },
            { label: "Failed",    value: loadingStats ? "…" : userStats?.stats?.failed    || 0, gradient: "from-rose-500 to-red-600",     icon: XCircleIcon     },
          ].map((stat, idx) => (
            <m.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07 }}
              className="glass rounded-2xl p-4 border border-[color:var(--glass-border)] flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs text-[color:var(--glass-muted)] font-medium">{stat.label}</p>
                <p className="text-2xl font-bold text-[color:var(--glass-text)] mt-0.5">{stat.value}</p>
              </div>
              <div className={`bg-gradient-to-br ${stat.gradient} w-10 h-10 rounded-xl flex items-center justify-center shadow-md shrink-0`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </m.div>
          ))}
        </div>

        {/* Start Verifying */}
        <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.28 }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[color:var(--glass-text)]">Start Verifying</h2>
            <Link href="/upload/content" className="text-xs font-semibold text-violet-500 hover:text-violet-400 transition">
              Choose type →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Text card — has live quota info */}
            <m.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.32 }}
              whileHover={{ y: quota?.remaining === 0 ? 0 : -5, transition: { duration: 0.18 } }}
            >
              <Link
                href="/upload/content/text"
                className={`block glass rounded-2xl p-5 border transition-all group h-full ${
                  quota?.remaining === 0
                    ? "border-rose-500/30 hover:border-rose-500/50 hover:shadow-lg hover:shadow-rose-500/10"
                    : "border-[color:var(--glass-border)] hover:border-violet-500/30 hover:shadow-lg"
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="bg-gradient-to-br from-violet-500 to-indigo-600 p-3 rounded-xl shadow-lg shadow-violet-500/25">
                    <DocumentTextIcon className="w-6 h-6 text-white" />
                  </div>
                  {quota?.remaining === 0 ? (
                    <span className="text-[10px] font-bold rounded-full px-2 py-0.5 border bg-rose-500/10 border-rose-500/20 text-rose-400 uppercase tracking-wide flex items-center gap-1">
                      <ExclamationTriangleIcon className="w-3 h-3" /> Limit reached
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold rounded-full px-2 py-0.5 border bg-emerald-500/10 border-emerald-500/20 text-emerald-400 uppercase tracking-wide">
                      {quota?.limit === null ? "Unlimited" : `${quota?.limit ?? 10}/day free`}
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-[color:var(--glass-text)] mb-1.5">Text Verification</h3>
                <p className="text-xs text-[color:var(--glass-muted)] leading-relaxed">
                  Verify news articles, social posts, and documents for authenticity.
                </p>
                <QuotaBar quota={quota} />
                <div className={`mt-4 flex items-center gap-1.5 text-xs font-semibold transition-all duration-200 ${
                  quota?.remaining === 0
                    ? "text-rose-400"
                    : "text-violet-500 group-hover:gap-3"
                }`}>
                  {quota?.remaining === 0 ? "Upgrade to continue →" : <>Verify now <ArrowRightIcon className="w-3.5 h-3.5" /></>}
                </div>
              </Link>
            </m.div>

            {/* Image + Video cards — unchanged */}
            {[
              {
                type: "image", label: "Image",
                desc: "Detect AI-generated or manipulated photos and verify their origin.",
                icon: PhotoIcon, gradient: "from-sky-500 to-cyan-500", glow: "shadow-sky-500/25",
                badge: "Coming soon", badgeColor: "bg-sky-500/10 border-sky-500/20 text-sky-400",
              },
              {
                type: "video", label: "Video",
                desc: "Spot deepfakes and manipulated footage with advanced AI analysis.",
                icon: VideoCameraIcon, gradient: "from-pink-500 to-rose-500", glow: "shadow-pink-500/25",
                badge: "Pro only", badgeColor: "bg-violet-500/10 border-violet-500/20 text-violet-400",
              },
            ].map((card, idx) => (
              <m.div
                key={card.type}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.40 + idx * 0.08 }}
                whileHover={{ y: -5, transition: { duration: 0.18 } }}
              >
                <Link
                  href={`/upload/content/${card.type}`}
                  className="block glass rounded-2xl p-5 border border-[color:var(--glass-border)] hover:border-violet-500/30 hover:shadow-lg transition-all group h-full"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`bg-gradient-to-br ${card.gradient} p-3 rounded-xl shadow-lg ${card.glow}`}>
                      <card.icon className="w-6 h-6 text-white" />
                    </div>
                    <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 border ${card.badgeColor} uppercase tracking-wide`}>
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[color:var(--glass-text)] mb-1.5">{card.label} Verification</h3>
                  <p className="text-xs text-[color:var(--glass-muted)] leading-relaxed">{card.desc}</p>
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-violet-500 group-hover:gap-3 transition-all duration-200">
                    Verify now <ArrowRightIcon className="w-3.5 h-3.5" />
                  </div>
                </Link>
              </m.div>
            ))}
          </div>
        </m.div>

        {/* Pro tip */}
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="glass rounded-2xl border border-[color:var(--glass-border)] p-4 flex items-start gap-3"
        >
          <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-sky-500 flex items-center justify-center shadow-md">
            <SparklesIcon className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold text-[color:var(--glass-text)] mb-0.5">Pro tip</p>
            <p className="text-xs text-[color:var(--glass-muted)] leading-relaxed">
              After verifying content, ask the{" "}
              <Link href="/chatbot" className="text-violet-400 hover:text-violet-300 font-semibold underline underline-offset-2 transition">
                AI Chatbot
              </Link>{" "}
              to explain the result in plain language or ask follow-up questions about the topic.
            </p>
          </div>
        </m.div>

      </div>
    </MotionProvider>
  );
}
