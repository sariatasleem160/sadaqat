import Link from "next/link";
import {
  AlertTriangle,
  Newspaper,
  Video,
  MessageCircle,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

export const metadata = {
  title: "Features — Sadaqat",
  description:
    "Everything Sadaqat does, in plain language. Anomaly detection, fake news cross-checks, deepfake analysis and an AI assistant to explain it all.",
};

const FEATURES = [
  {
    title: "Anomaly detection",
    desc:
      "Identify unusual patterns in digital content — flag inconsistencies before they spread.",
    Icon: AlertTriangle,
  },
  {
    title: "Fake news cross-check",
    desc:
      "Verify articles and posts against Wikipedia and live news headlines, not gut feel.",
    Icon: Newspaper,
  },
  {
    title: "Deepfake analysis",
    desc:
      "Detect manipulated images and video. Coming next — image is in beta, video in development.",
    Icon: Video,
  },
  {
    title: "Explainer assistant",
    desc:
      "An AI that explains your verification result using only the data we found — never invented.",
    Icon: MessageCircle,
  },
];

const PRINCIPLES = [
  {
    title: "Source-grounded",
    body: "Every verdict is paired with the actual sources we relied on. You can click through and check.",
  },
  {
    title: "Conservative",
    body: "If we cannot determine something, we say 'unverified' instead of guessing.",
  },
  {
    title: "Multi-format",
    body: "Text today; images and video on the roadmap with the same explainable approach.",
  },
];

export default function FeaturesPage() {
  return (
    <>
      <section className="container-page pt-20 pb-16 md:pt-28 md:pb-20">
        <div className="max-w-2xl">
          <p className="eyebrow fade-up">Features</p>
          <h1
            className="fade-up-1 mt-5 font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.05] tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Built for clarity, <span className="italic text-muted-fg">not noise.</span>
          </h1>
          <p className="fade-up-2 mt-5 text-lg leading-relaxed text-muted-fg">
            Sadaqat does a small set of things — and does them transparently.
            Everything you see comes with the reasoning behind it.
          </p>
        </div>
      </section>

      <section className="container-page pb-16 md:pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-default border border-default rounded-xl overflow-hidden">
          {FEATURES.map(({ title, desc, Icon }) => (
            <article
              key={title}
              className="bg-surface p-7 sm:p-8 hover:bg-surface-2 transition-colors"
            >
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-default text-base-fg"
                style={{ background: "var(--surface-2)" }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <h2
                className="mt-6 font-serif text-2xl leading-tight tracking-tight text-base-fg"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-fg">{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-default">
        <div className="container-page section grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Principles</p>
            <h2
              className="mt-4 font-serif text-4xl sm:text-5xl leading-tight tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              How we decide what to ship.
            </h2>
            <p className="mt-4 text-muted-fg">
              These three rules sit above everything Sadaqat builds. They are
              the easiest way to understand the product.
            </p>
          </div>
          <div className="lg:col-span-7 space-y-8">
            {PRINCIPLES.map((p, i) => (
              <div key={p.title} className="flex gap-5">
                <span
                  className="font-serif text-3xl leading-none tabular-nums text-subtle-fg shrink-0 w-12"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  0{i + 1}
                </span>
                <div className="border-l border-default pl-6">
                  <h3
                    className="font-serif text-2xl leading-tight tracking-tight text-base-fg"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {p.title}
                  </h3>
                  <p className="mt-3 text-sm text-muted-fg leading-relaxed">
                    {p.body}
                  </p>
                </div>
              </div>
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
              Try it on something you&rsquo;ve seen today.
            </h3>
            <p className="mt-2 text-sm text-muted-fg max-w-xl">
              Free tier includes 10 text verifications per day. No card, no signup wall.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link href="/upload/content" className="btn btn-accent btn-lg">
              Verify content
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/working" className="btn btn-secondary btn-lg">
              See how it works
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
