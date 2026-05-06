import Link from "next/link";
import { Check, X, ArrowRight, Zap, Shield, CreditCard, RefreshCcw } from "lucide-react";

const plans = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    desc: "Great for occasional fact-checking. No card needed.",
    badge: null,
    cta: "Get started free",
    ctaHref: "/signup",
    highlight: false,
    features: [
      { label: "Text verification",         value: "Unlimited",      ok: true  },
      { label: "Image verification",        value: "3 / month",      ok: true  },
      { label: "Video verification",        value: "Not included",   ok: false },
      { label: "AI Chatbot — Guide mode",   value: "Included",       ok: true  },
      { label: "AI Chatbot — Explainer",    value: "Not included",   ok: false },
      { label: "Verification history",      value: "Not included",   ok: false },
      { label: "Support",                   value: "Community",      ok: true  },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$9.99",
    period: "per month",
    desc: "For researchers, journalists, and teams who verify daily.",
    badge: "Most Popular",
    cta: "Subscribe to Pro",
    ctaHref: "/signup",
    highlight: true,
    features: [
      { label: "Text verification",         value: "Unlimited",      ok: true  },
      { label: "Image verification",        value: "Unlimited",      ok: true  },
      { label: "Video verification",        value: "Unlimited",      ok: true  },
      { label: "AI Chatbot — Guide mode",   value: "Included",       ok: true  },
      { label: "AI Chatbot — Explainer",    value: "Included",       ok: true  },
      { label: "Verification history",      value: "30 days",        ok: true  },
      { label: "Support",                   value: "Priority email", ok: true  },
    ],
  },
];

const overview = [
  { icon: "💬", label: "Text",   free: "Unlimited",  pro: "Unlimited"  },
  { icon: "🖼",  label: "Images", free: "3 / month",  pro: "Unlimited"  },
  { icon: "🎬", label: "Video",  free: "—",           pro: "Unlimited"  },
];

const faqs = [
  {
    q: "What counts as one image attempt?",
    a: "Each upload-and-verify of an image uses one attempt. Re-verifying the same image is a new attempt. Text verifications never count against your limit.",
  },
  {
    q: "Can I upgrade from Free to Pro at any time?",
    a: "Yes — upgrade whenever you need to. Your 3 monthly free image attempts are not deducted from your new Pro quota.",
  },
  {
    q: "What happens when I use all 3 free image attempts?",
    a: "You'll see a prompt to upgrade to Pro. Text verification remains available with no restrictions.",
  },
  {
    q: "Is video verification available on the free plan?",
    a: "No. Video detection requires significant AI compute and is a Pro-only feature.",
  },
  {
    q: "Can I cancel my Pro subscription anytime?",
    a: "Yes — cancel at any time from your account settings. You keep Pro access until the end of your billing period.",
  },
];

const trust = [
  { icon: CreditCard,   label: "No card for Free" },
  { icon: RefreshCcw,   label: "Cancel anytime"    },
  { icon: Shield,       label: "Secure payments"   },
  { icon: Zap,          label: "Instant access"    },
];

export default function PricingPage() {
  return (
    <main className="min-h-screen relative overflow-hidden">

      {/* ── Background orbs ── */}
      <div className="pricing-orb pricing-orb-1" />
      <div className="pricing-orb pricing-orb-2" />
      <div className="pricing-orb pricing-orb-3" />
      <div className="working-grid" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20">

        {/* ── Header ── */}
        <div className="mx-auto max-w-2xl text-center anim-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] px-3 py-1.5 text-xs font-semibold text-[color:var(--glass-text)] shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-500 animate-pulse" />
            Sadaqat • Pricing
          </div>
          <h1 className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-tight text-[color:var(--glass-text)] leading-tight">
            Simple,{" "}
            <span className="text-gradient">transparent pricing</span>
          </h1>
          <p className="mt-4 text-base text-[color:var(--glass-muted)]">
            Start free. Upgrade when you need more power.
            No hidden fees, no surprises.
          </p>
        </div>

        {/* ── At-a-glance overview ── */}
        <div className="mt-10 max-w-xl mx-auto anim-fade-up-d1">
          <div className="glass rounded-2xl border border-[color:var(--glass-border)] overflow-hidden">
            <div className="grid grid-cols-4 text-xs font-bold text-[color:var(--glass-muted)] px-5 py-3 border-b border-[color:var(--glass-border)]">
              <span>Content type</span>
              <span className="text-center">Free</span>
              <span className="text-center col-span-2 text-violet-500">Pro</span>
            </div>
            {overview.map((row) => (
              <div key={row.label} className="grid grid-cols-4 items-center px-5 py-3 border-b border-[color:var(--glass-border)] last:border-0 text-sm">
                <span className="flex items-center gap-2 font-medium text-[color:var(--glass-text)]">
                  <span>{row.icon}</span> {row.label}
                </span>
                <span className="text-center text-[color:var(--glass-muted)]">{row.free}</span>
                <span className="text-center col-span-2 font-semibold text-violet-500">{row.pro}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Plan cards ── */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto anim-fade-up-d2">

          {plans.map((plan) =>
            plan.highlight ? (
              /* Pro — gradient border wrapper */
              <div key={plan.id} className="relative">
                {/* Most Popular badge */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-600 px-4 py-1 text-xs font-bold text-white shadow-lg shadow-violet-500/30">
                  <Zap className="h-3 w-3" /> {plan.badge}
                </div>

                {/* Gradient border */}
                <div className="rounded-2xl p-[1.5px] shadow-xl shadow-violet-500/20 h-full"
                  style={{ background: "linear-gradient(135deg,#8b5cf6,#ec4899,#6366f1)" }}>
                  <div className="glass rounded-2xl p-7 h-full flex flex-col">
                    <PlanContent plan={plan} />
                  </div>
                </div>
              </div>
            ) : (
              /* Free — standard glass card */
              <div key={plan.id} className="glass rounded-2xl p-7 border border-[color:var(--glass-border)] flex flex-col">
                <PlanContent plan={plan} />
              </div>
            )
          )}

        </div>

        {/* ── FAQ ── */}
        <div className="mt-20 max-w-3xl mx-auto anim-fade-up-d3">
          <h2 className="text-2xl font-extrabold text-center text-[color:var(--glass-text)] mb-6">
            Frequently asked questions
          </h2>

          <div className="flex flex-col gap-3">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="glass rounded-2xl border border-[color:var(--glass-border)] group"
              >
                <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none select-none">
                  <span className="text-sm font-semibold text-[color:var(--glass-text)]">{faq.q}</span>
                  <svg className="faq-chevron h-4 w-4 shrink-0 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <p className="px-5 pb-4 text-sm text-[color:var(--glass-muted)] leading-relaxed border-t border-[color:var(--glass-border)] pt-3">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>

        {/* ── Trust badges ── */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6">
          {trust.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-sm text-[color:var(--glass-muted)]">
              <Icon className="h-4 w-4 text-violet-500 shrink-0" />
              {label}
            </div>
          ))}
        </div>

        {/* ── Bottom CTA ── */}
        <div className="mt-12 relative overflow-hidden glass rounded-2xl p-8 border border-[color:var(--glass-border)] text-center">
          <div className="absolute inset-0 -z-10 opacity-15 bg-gradient-to-br from-violet-500 via-transparent to-pink-500 rounded-2xl" />
          <h2 className="text-xl font-bold text-[color:var(--glass-text)]">Not sure which plan fits?</h2>
          <p className="mt-2 text-sm text-[color:var(--glass-muted)]">
            Start on Free — no card required. You can upgrade the moment you need more.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/signup" className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-500">
              Start for free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/features" className="inline-flex items-center gap-2 rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] px-6 py-2.5 text-sm font-semibold text-[color:var(--glass-text)] transition hover:opacity-80">
              See all features
            </Link>
          </div>
        </div>

      </div>
    </main>
  );
}

/* ── Shared card inner content ── */
function PlanContent({ plan }) {
  return (
    <>
      {/* Plan header */}
      <div>
        <span className="text-xs font-bold tracking-widest uppercase text-[color:var(--glass-muted)]">
          {plan.name}
        </span>
        <div className="mt-1 flex items-end gap-1">
          <span className="text-4xl font-extrabold text-[color:var(--glass-text)]">{plan.price}</span>
          <span className="mb-1 text-sm text-[color:var(--glass-muted)]">/ {plan.period}</span>
        </div>
        <p className="mt-2 text-sm text-[color:var(--glass-muted)]">{plan.desc}</p>
      </div>

      {/* Divider */}
      <div className="my-5 h-px bg-[color:var(--glass-border)]" />

      {/* Feature list */}
      <ul className="flex-1 flex flex-col gap-3">
        {plan.features.map((f) => (
          <li key={f.label} className="flex items-start gap-3">
            {f.ok ? (
              <Check className="h-4 w-4 shrink-0 mt-0.5 text-emerald-500" />
            ) : (
              <X className="h-4 w-4 shrink-0 mt-0.5 text-[color:var(--glass-muted)] opacity-40" />
            )}
            <span className={`text-sm ${f.ok ? "text-[color:var(--glass-text)]" : "text-[color:var(--glass-muted)] opacity-50"}`}>
              {f.label}
              {f.ok && f.value !== "Included" && (
                <span className="ml-1.5 text-xs font-semibold text-violet-500">— {f.value}</span>
              )}
            </span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <div className="mt-7">
        <Link
          href={plan.ctaHref}
          className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
            plan.highlight
              ? "bg-violet-600 text-white shadow-md hover:bg-violet-500 shadow-violet-500/20"
              : "border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] text-[color:var(--glass-text)] hover:opacity-80"
          }`}
        >
          {plan.cta} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </>
  );
}
