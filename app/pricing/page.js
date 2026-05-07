"use client";

import Link from "next/link";
import { useSession } from "../components/SessionProvider";
import { Check, Minus, ArrowUpRight } from "lucide-react";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "PKR 0",
    period: "forever",
    desc: "For occasional fact-checking. Generous by design.",
    featured: false,
    features: [
      { label: "Text verification", value: "10 / day" },
      { label: "Image verification", value: "3 / month" },
      { label: "Video verification", value: null },
      { label: "Assistant — Guide mode", value: "Included" },
      { label: "Assistant — Explainer mode", value: null },
      { label: "Verification history", value: null },
      { label: "Priority support", value: null },
    ],
  },
  {
    id: "standard",
    name: "Standard",
    price: "PKR 1,799",
    period: "per month",
    desc: "For researchers and journalists who verify daily.",
    featured: true,
    features: [
      { label: "Text verification", value: "100 / day" },
      { label: "Image verification", value: "Unlimited" },
      { label: "Video verification", value: null },
      { label: "Assistant — Guide mode", value: "Enhanced" },
      { label: "Assistant — Explainer mode", value: "Included" },
      { label: "Verification history", value: "30 days" },
      { label: "Priority support", value: null },
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: "PKR 2,599",
    period: "per month",
    desc: "Full access for power users — every feature, highest limits.",
    featured: false,
    features: [
      { label: "Text verification", value: "Unlimited" },
      { label: "Image verification", value: "Unlimited" },
      { label: "Video verification", value: "Unlimited" },
      { label: "Assistant — Guide mode", value: "Full access" },
      { label: "Assistant — Explainer mode", value: "Full access" },
      { label: "Verification history", value: "Unlimited" },
      { label: "Priority support", value: "Included" },
    ],
  },
];

const FAQS = [
  {
    q: "How does billing work?",
    a: "Pay via bank transfer. Once your payment is verified by an admin (typically within 24 hours), your plan activates for 30 days. You can renew manually at any time.",
  },
  {
    q: "Can I upgrade later?",
    a: "Yes. Pick a plan, complete the bank transfer, and upload your payment proof. We&rsquo;ll switch you over once it&rsquo;s reviewed.",
  },
  {
    q: "What happens if my payment is rejected?",
    a: "An admin will note the reason — usually an incorrect amount or an unclear screenshot. You can re-submit a clearer proof and try again.",
  },
  {
    q: "Is video verification live?",
    a: "Video analysis is available on Premium but only when our full pipeline is enabled. Check your dashboard for the current status.",
  },
];

export default function PricingPage() {
  const { user, sessionChecked } = useSession();

  const ctaFor = (plan) => {
    if (plan.id === "free")
      return {
        href: user ? "/upload" : "/signup",
        label: user ? "Go to dashboard" : "Get started free",
      };
    if (!sessionChecked)
      return { href: `/subscribe/${plan.id}`, label: `Subscribe — ${plan.name}` };
    return {
      href: user ? `/subscribe/${plan.id}` : "/login",
      label: user ? `Subscribe — ${plan.name}` : "Sign in to subscribe",
    };
  };

  return (
    <>
      <section className="container-page pt-20 pb-14 md:pt-28 md:pb-16">
        <div className="max-w-2xl">
          <p className="eyebrow fade-up">Pricing</p>
          <h1
            className="fade-up-1 mt-5 font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.05] tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Honest pricing,
            <br />
            <span className="italic text-muted-fg">in Pakistani Rupees.</span>
          </h1>
          <p className="fade-up-2 mt-5 text-lg leading-relaxed text-muted-fg">
            Start free. Upgrade when you need more. Bank transfer, 30-day
            access, no auto-renew tricks.
          </p>
        </div>
      </section>

      <section className="container-page pb-16 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-default border border-default rounded-xl overflow-hidden">
          {PLANS.map((plan) => {
            const cta = ctaFor(plan);
            return (
              <article
                key={plan.id}
                className={`p-7 sm:p-8 flex flex-col ${
                  plan.featured ? "bg-surface-2" : "bg-surface"
                }`}
              >
                <div className="flex items-baseline justify-between">
                  <h2 className="text-base font-semibold tracking-tight text-base-fg">
                    {plan.name}
                  </h2>
                  {plan.featured && (
                    <span className="badge badge-accent">Most popular</span>
                  )}
                </div>
                <p className="mt-2 text-sm text-muted-fg">{plan.desc}</p>

                <div className="mt-6 flex items-baseline gap-2">
                  <span
                    className="font-serif text-5xl leading-none tabular-nums tracking-tight"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {plan.price}
                  </span>
                  <span className="text-sm text-subtle-fg">/ {plan.period}</span>
                </div>

                <Link
                  href={cta.href}
                  className={`mt-6 ${
                    plan.featured ? "btn btn-primary" : "btn btn-secondary"
                  } btn-lg w-full justify-center`}
                >
                  {cta.label}
                </Link>

                <ul className="mt-8 space-y-3 border-t border-default pt-6">
                  {plan.features.map((f) => (
                    <li key={f.label} className="flex items-start gap-3 text-sm">
                      {f.value ? (
                        <Check className="h-4 w-4 mt-0.5 text-base-fg shrink-0" />
                      ) : (
                        <Minus className="h-4 w-4 mt-0.5 text-subtle-fg shrink-0" />
                      )}
                      <span
                        className={`flex-1 ${
                          f.value ? "text-base-fg" : "text-subtle-fg line-through"
                        }`}
                      >
                        {f.label}
                      </span>
                      {f.value && (
                        <span className="text-xs font-medium text-muted-fg shrink-0 tabular-nums">
                          {f.value}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs text-subtle-fg">
          Bank transfer · Reviewed within 24 hours · Cancel anytime
        </p>
      </section>

      <section className="border-t border-default">
        <div className="container-page section grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">FAQ</p>
            <h2
              className="mt-4 font-serif text-4xl sm:text-5xl leading-tight tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Common questions.
            </h2>
            <p className="mt-4 text-muted-fg max-w-md">
              Still curious? Drop us a note from the contact page and we&rsquo;ll
              get back to you.
            </p>
          </div>

          <div className="lg:col-span-8 border-t border-default">
            {FAQS.map(({ q, a }) => (
              <details key={q} className="group py-6 border-b border-default">
                <summary className="cursor-pointer list-none flex items-start justify-between gap-6">
                  <h3 className="text-lg font-medium tracking-tight text-base-fg">
                    {q}
                  </h3>
                  <span className="text-2xl leading-none text-subtle-fg group-open:hidden">
                    +
                  </span>
                  <span className="hidden text-2xl leading-none text-subtle-fg group-open:inline">
                    −
                  </span>
                </summary>
                <p
                  className="mt-3 text-base text-muted-fg leading-relaxed max-w-prose"
                  dangerouslySetInnerHTML={{ __html: a }}
                />
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page section">
        <div className="card card-padded flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3
              className="font-serif text-2xl sm:text-3xl leading-tight tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Start with free. Always.
            </h3>
            <p className="mt-2 text-sm text-muted-fg max-w-xl">
              No credit card. No trial countdown. Move up when it&rsquo;s
              actually useful.
            </p>
          </div>
          <Link href={user ? "/upload" : "/signup"} className="btn btn-accent btn-lg shrink-0">
            {user ? "Open dashboard" : "Create your account"}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
