import Link from "next/link";
import {
  Upload,
  Search,
  ShieldCheck,
  MessageSquareText,
  ArrowUpRight,
} from "lucide-react";

export const metadata = {
  title: "How it works — Sadaqat",
  description:
    "From a single claim to a sourced answer. Four quiet steps with the reasoning shown next to every verdict.",
};

const STEPS = [
  {
    n: "01",
    title: "You bring the content",
    body:
      "Paste an article, social post, or claim. Image and video support is on the roadmap; text is fully live today.",
    Icon: Upload,
  },
  {
    n: "02",
    title: "We read and ground it",
    body:
      "Sadaqat extracts entities and topics, then cross-checks against Wikipedia and live news for context.",
    Icon: Search,
  },
  {
    n: "03",
    title: "We give you a verdict",
    body:
      "Real, fake, or misleading — with a confidence score, the reasons that drove the call, and the sources behind it.",
    Icon: ShieldCheck,
  },
  {
    n: "04",
    title: "Ask the assistant",
    body:
      "Want a deeper read? The Sadaqat assistant explains your verdict using only the evidence we found.",
    Icon: MessageSquareText,
  },
];

export default function WorkingPage() {
  return (
    <>
      <section className="container-page pt-20 pb-16 md:pt-28 md:pb-20">
        <div className="max-w-2xl">
          <p className="eyebrow fade-up">How it works</p>
          <h1
            className="fade-up-1 mt-5 font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.05] tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            From a claim
            <br />
            <span className="italic text-muted-fg">to a sourced answer.</span>
          </h1>
          <p className="fade-up-2 mt-5 text-lg leading-relaxed text-muted-fg">
            Four quiet steps. Nothing happens behind a curtain — every part of
            the verdict is shown.
          </p>
        </div>
      </section>

      <section className="container-page pb-20">
        <ol className="border border-default rounded-xl divide-y divide-default overflow-hidden bg-surface">
          {STEPS.map(({ n, title, body, Icon }, i) => (
            <li
              key={n}
              className={`grid grid-cols-12 gap-6 p-6 sm:p-8 hover:bg-surface-2 transition-colors fade-up-${
                i + 1
              }`}
            >
              <div className="col-span-12 sm:col-span-2 flex items-start gap-4 sm:block">
                <span
                  className="font-serif text-4xl sm:text-5xl leading-none tabular-nums text-subtle-fg"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {n}
                </span>
              </div>
              <div className="col-span-12 sm:col-span-8">
                <h2 className="text-xl font-semibold tracking-tight text-base-fg">
                  {title}
                </h2>
                <p className="mt-2 text-base leading-relaxed text-muted-fg max-w-prose">
                  {body}
                </p>
              </div>
              <div className="col-span-12 sm:col-span-2 flex sm:justify-end">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-default text-base-fg"
                  style={{ background: "var(--surface-2)" }}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-default">
        <div className="container-page section">
          <div className="max-w-2xl">
            <p className="eyebrow">What you&rsquo;ll see</p>
            <h2
              className="mt-4 font-serif text-4xl sm:text-5xl leading-tight tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              The output, anatomy.
            </h2>
            <p className="mt-4 text-muted-fg">
              A Sadaqat verdict is always three things, never one.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                k: "Verdict",
                v: "Real / Fake / Misleading / Unverified",
                d: "A single, plain-language label. Calibrated, not a vibe.",
              },
              {
                k: "Confidence",
                v: "0 — 100%",
                d: "How sure the model is. Lower confidence is a feature, not a bug.",
              },
              {
                k: "Evidence",
                v: "Sources & reasons",
                d: "The actual headlines and Wikipedia notes that influenced the call.",
              },
            ].map((row) => (
              <div key={row.k} className="card card-padded">
                <div className="text-xs font-semibold uppercase tracking-wider text-subtle-fg">
                  {row.k}
                </div>
                <div
                  className="mt-3 font-serif text-2xl leading-tight tracking-tight"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {row.v}
                </div>
                <p className="mt-3 text-sm text-muted-fg leading-relaxed">{row.d}</p>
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
              Ready when you are.
            </h3>
            <p className="mt-2 text-sm text-muted-fg max-w-xl">
              Verify a piece of content right now — first 10 a day are on us.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link href="/upload/content" className="btn btn-accent btn-lg">
              Start verifying
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/features" className="btn btn-secondary btn-lg">
              See features
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
