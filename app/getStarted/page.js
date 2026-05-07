import Link from "next/link";
import {
  ArrowUpRight,
  ShieldCheck,
  ZapOff,
  Globe2,
} from "lucide-react";

export const metadata = {
  title: "Get started — Sadaqat",
};

const PERKS = [
  {
    Icon: ShieldCheck,
    title: "Source-grounded verdicts",
    body: "We never invent evidence. Every verdict is paired with the actual sources we relied on.",
  },
  {
    Icon: ZapOff,
    title: "Quiet by design",
    body: "No hype, no manipulation tactics. A verdict is just a verdict — with the reasons attached.",
  },
  {
    Icon: Globe2,
    title: "Pakistan & global context",
    body: "Tuned for South-Asian news context and politics, while still working on global content.",
  },
];

export default function GetStartedPage() {
  return (
    <>
      <section className="container-page pt-20 pb-14 md:pt-28 md:pb-16">
        <div className="max-w-2xl">
          <p className="eyebrow fade-up">Welcome</p>
          <h1
            className="fade-up-1 mt-5 font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.05] tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Two paths.
            <br />
            <span className="italic text-muted-fg">Pick one.</span>
          </h1>
          <p className="fade-up-2 mt-5 text-lg leading-relaxed text-muted-fg">
            Try Sadaqat right now without an account, or create one to track
            your verifications and unlock higher limits.
          </p>
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-default border border-default rounded-xl overflow-hidden">
          <article className="bg-surface p-8 sm:p-10 flex flex-col">
            <p className="eyebrow">No commitment</p>
            <h2
              className="mt-4 font-serif text-3xl sm:text-4xl leading-tight tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Try it as a guest.
            </h2>
            <p className="mt-3 text-muted-fg max-w-md">
              Verify content directly. No signup. Some features (history, plans)
              require an account.
            </p>
            <div className="mt-auto pt-8">
              <Link href="/upload/content" className="btn btn-secondary btn-lg">
                Verify content
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </article>

          <article className="bg-surface-2 p-8 sm:p-10 flex flex-col">
            <p className="eyebrow">Recommended</p>
            <h2
              className="mt-4 font-serif text-3xl sm:text-4xl leading-tight tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Create your account.
            </h2>
            <p className="mt-3 text-muted-fg max-w-md">
              Free forever. 10 text verifications per day, full chatbot access,
              and a record of everything you check.
            </p>
            <div className="mt-auto pt-8 flex flex-col sm:flex-row gap-3">
              <Link href="/signup" className="btn btn-primary btn-lg">
                Get started
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/login" className="btn btn-ghost btn-lg">
                Sign in
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section className="border-t border-default">
        <div className="container-page section grid grid-cols-1 md:grid-cols-3 gap-6">
          {PERKS.map(({ Icon, title, body }) => (
            <div key={title} className="flex flex-col gap-3">
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-default text-base-fg"
                style={{ background: "var(--surface-2)" }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <h3 className="text-base font-semibold tracking-tight text-base-fg">
                {title}
              </h3>
              <p className="text-sm text-muted-fg leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
