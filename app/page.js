import Link from "next/link";
import {
  ArrowUpRight,
  ShieldCheck,
  Search,
  Sparkles,
  Quote,
  FileText,
  Image as ImageIcon,
  PlayCircle,
  Globe2,
  Lock,
  Scale,
  BookOpen,
  Newspaper,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Languages,
  Clock,
} from "lucide-react";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Trustbar />
      <WhatWeVerify />
      <HowItWorks />
      <CapabilityMatrix />
      <Promise />
      <Voices />
      <Faq />
      <CtaBanner />
    </>
  );
}

/* ----------------------------- HERO ----------------------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="hero-accent" aria-hidden="true" />
      <div className="container-page pt-20 pb-20 md:pt-28 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Copy */}
          <div className="lg:col-span-7">
            <p className="eyebrow fade-up">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ background: "var(--accent)" }}
              />
              Verified intelligence
            </p>

            <h1
              className="fade-up-1 mt-6 font-serif text-5xl sm:text-6xl md:text-7xl leading-[1.02] tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Tell what&rsquo;s real
              <br />
              <span className="italic text-muted-fg">
                from what&rsquo;s not.
              </span>
            </h1>

            <p className="fade-up-2 mt-6 max-w-xl text-base sm:text-lg text-muted-fg leading-relaxed">
              Sadaqat verifies articles, posts, and claims with a clear verdict,
              a confidence score, and the sources behind every decision —
              never invented evidence, never a black box.
            </p>

            <div className="fade-up-3 mt-9 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Link href="/signup" className="btn btn-primary btn-lg">
                Get started — it&rsquo;s free
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/upload/content" className="btn btn-secondary btn-lg">
                Verify a piece of content
              </Link>
            </div>

            <p className="fade-up-4 mt-5 text-xs text-subtle-fg">
              No credit card · 10 free verifications per day · Cancel anytime
            </p>
          </div>

          {/* Verifier preview card */}
          <div className="lg:col-span-5">
            <HeroPreview />
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroPreview() {
  return (
    <div className="fade-up-3 relative">
      {/* faint stack behind the main card */}
      <div
        className="absolute inset-0 translate-x-3 translate-y-3 rounded-xl border border-default opacity-60"
        style={{ background: "var(--surface-2)" }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-xl border border-default opacity-80"
        style={{ background: "var(--surface)" }}
        aria-hidden="true"
      />

      <article className="relative card card-padded">
        {/* header strip */}
        <div className="flex items-center justify-between border-b border-default pb-4">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wider uppercase text-subtle-fg">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--accent)" }}
            />
            Live verification
          </div>
          <span className="text-[10px] uppercase tracking-wider text-subtle-fg">
            Demo
          </span>
        </div>

        {/* claim */}
        <p className="mt-5 text-xs uppercase tracking-wider text-subtle-fg">
          Claim
        </p>
        <p className="mt-2 text-base leading-relaxed text-base-fg">
          &ldquo;A new study found that drinking three cups of coffee a day
          extends lifespan by ten years.&rdquo;
        </p>

        {/* verdict row */}
        <div className="mt-6 flex items-center justify-between">
          <span
            className="inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium"
            style={{
              borderColor: "rgba(217, 119, 6, 0.35)",
              background: "rgba(217, 119, 6, 0.08)",
              color: "var(--warning, #B45309)",
            }}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Misleading
          </span>
          <span className="text-sm tabular-nums text-muted-fg">
            confidence{" "}
            <span className="text-base-fg font-semibold">82%</span>
          </span>
        </div>

        {/* confidence bar */}
        <div
          className="mt-3 h-1.5 w-full rounded-full overflow-hidden"
          style={{ background: "var(--surface-2)" }}
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full"
            style={{ width: "82%", background: "var(--accent)" }}
          />
        </div>

        {/* sources */}
        <p className="mt-6 text-xs uppercase tracking-wider text-subtle-fg">
          Sources cross-checked
        </p>
        <ul className="mt-3 space-y-2.5 text-sm">
          {[
            { Icon: BookOpen, label: "Wikipedia · Coffee & health" },
            { Icon: Newspaper, label: "Reuters · diet study coverage" },
            { Icon: Globe2, label: "Google News · 12 related articles" },
          ].map(({ Icon, label }) => (
            <li key={label} className="flex items-center gap-2.5 text-muted-fg">
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {label}
            </li>
          ))}
        </ul>

        {/* footer */}
        <div className="mt-6 pt-5 border-t border-default flex items-center justify-between text-xs text-subtle-fg">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            Verified in 1.8s
          </span>
          <Link
            href="/upload/content"
            className="inline-flex items-center gap-1 text-base-fg hover:text-accent transition-colors"
          >
            Try it
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </article>
    </div>
  );
}

/* ---------------------------- TRUSTBAR --------------------------- */

function Trustbar() {
  const items = [
    "Source-grounded verdicts",
    "Explainable by design",
    "Pakistan & global context",
    "Privacy-first uploads",
    "Independent · Non-partisan",
  ];
  return (
    <section className="border-y border-default bg-surface-2/50">
      <div className="container-page py-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
        {items.map((t) => (
          <span
            key={t}
            className="text-xs font-medium uppercase tracking-wider text-subtle-fg"
          >
            {t}
          </span>
        ))}
      </div>
    </section>
  );
}

/* -------------------------- WHAT WE VERIFY ----------------------- */

function WhatWeVerify() {
  const cards = [
    {
      Icon: FileText,
      tag: "Available",
      title: "Text & news articles",
      body: "Paste a story, a tweet, a WhatsApp forward, or a single claim. We extract entities, cross-check, and return a sourced verdict.",
      tone: "ready",
    },
    {
      Icon: ImageIcon,
      tag: "Coming soon",
      title: "Images & screenshots",
      body: "Detect manipulated images, reverse-search context, and read embedded text to verify what the image is actually claiming.",
      tone: "soon",
    },
    {
      Icon: PlayCircle,
      tag: "Coming soon",
      title: "Short-form video",
      body: "Transcript-aware verification for clips and reels — catch out-of-context edits and AI-generated narration.",
      tone: "soon",
    },
  ];

  return (
    <section className="section">
      <div className="container-page">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">What we verify</p>
            <h2
              className="mt-4 font-serif text-4xl sm:text-5xl leading-tight tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Built for the way misinformation actually spreads.
            </h2>
            <p className="mt-4 text-muted-fg max-w-xl">
              From a single forwarded message to a full article — Sadaqat reads
              the claim, finds the entities, and grounds its verdict in real
              sources you can open and read.
            </p>
          </div>
          <Link
            href="/features"
            className="text-sm font-medium text-base-fg hover:text-accent inline-flex items-center gap-1.5 transition-colors"
          >
            Explore all features
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {cards.map(({ Icon, tag, title, body, tone }) => (
            <article
              key={title}
              className="card card-hover card-padded flex flex-col"
            >
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-default text-base-fg"
                  style={{ background: "var(--surface-2)" }}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-md border"
                  style={
                    tone === "ready"
                      ? {
                          color: "var(--accent)",
                          borderColor: "var(--accent-ring)",
                          background: "var(--accent-soft)",
                        }
                      : {
                          color: "var(--text-subtle)",
                          borderColor: "var(--border)",
                          background: "var(--surface-2)",
                        }
                  }
                >
                  {tag}
                </span>
              </div>
              <h3
                className="mt-7 font-serif text-2xl leading-tight tracking-tight text-base-fg"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-fg">
                {body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------- HOW IT WORKS ------------------------ */

function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Bring the content",
      body: "Paste a news article, social post, or claim. Image and video support is coming next.",
      Icon: Search,
    },
    {
      n: "02",
      title: "We cross-check the world",
      body: "Sadaqat reads the claim, finds entities, and consults Wikipedia and live news to ground its judgement.",
      Icon: Sparkles,
    },
    {
      n: "03",
      title: "Get a verdict you can trust",
      body: "Real, fake, or misleading — with a confidence score, the reasons, and the sources we relied on.",
      Icon: ShieldCheck,
    },
  ];

  return (
    <section className="section border-t border-default">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="eyebrow">How it works</p>
          <h2
            className="mt-4 font-serif text-4xl sm:text-5xl leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            From a single claim to a sourced answer.
          </h2>
          <p className="mt-4 text-muted-fg">
            Three quiet steps. No black box. The reasoning lives next to the
            verdict so you can decide for yourself.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* connector line */}
          <div
            className="hidden md:block absolute top-[68px] left-[8%] right-[8%] h-px"
            style={{ background: "var(--border)" }}
            aria-hidden="true"
          />
          {steps.map(({ n, title, body, Icon }) => (
            <article key={n} className="card card-hover card-padded relative">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-wider uppercase text-subtle-fg">
                  Step {n}
                </span>
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-default text-base-fg"
                  style={{ background: "var(--surface-2)" }}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <h3
                className="mt-7 font-serif text-2xl leading-tight tracking-tight text-base-fg"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-fg">
                {body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------- CAPABILITY MATRIX --------------------- */

function CapabilityMatrix() {
  const features = [
    {
      Icon: ShieldCheck,
      title: "Verdict + confidence",
      body: "A clear Real / Misleading / Fake call paired with a confidence score, never a vague maybe.",
      meta: "Every result",
    },
    {
      Icon: BookOpen,
      title: "Cited sources",
      body: "Every verdict opens up to the actual Wikipedia and news articles that informed it.",
      meta: "Wikipedia + News",
    },
    {
      Icon: MessageSquare,
      title: "VerifyBot chat",
      body: "Ask follow-up questions in plain language. Free tier includes generous chat access.",
      meta: "Powered by Gemini",
    },
    {
      Icon: Languages,
      title: "South-Asian context",
      body: "Tuned for Pakistan and the broader region while still working on global content.",
      meta: "Region-aware",
    },
    {
      Icon: Lock,
      title: "Privacy-first",
      body: "Uploads aren\u2019t sold or shared. Your verifications are visible only to you.",
      meta: "Account-scoped",
    },
    {
      Icon: Scale,
      title: "Conservative by policy",
      body: "When evidence is thin, we say so. We never invent a source to support a verdict.",
      meta: "Built-in",
    },
  ];

  return (
    <section className="section border-t border-default">
      <div className="container-page">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">What you get</p>
            <h2
              className="mt-4 font-serif text-4xl sm:text-5xl leading-tight tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Capabilities, not theatre.
            </h2>
            <p className="mt-4 text-muted-fg">
              A focused toolset that helps you decide — without the noise.
            </p>
          </div>
          <Link
            href="/features"
            className="text-sm font-medium text-base-fg hover:text-accent inline-flex items-center gap-1.5 transition-colors"
          >
            Full feature list
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ Icon, title, body, meta }, i) => (
            <article
              key={title}
              className="capability-card group relative card card-hover overflow-hidden"
            >
              {/* top accent rail — lights up on hover */}
              <span
                className="absolute inset-x-0 top-0 h-px transition-opacity opacity-0 group-hover:opacity-100"
                style={{ background: "var(--accent)" }}
                aria-hidden="true"
              />

              <div className="p-6 sm:p-7 flex flex-col h-full">
                {/* header row: icon tile + meta */}
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors group-hover:border-[color:var(--accent-ring)]"
                    style={{
                      background: "var(--accent-soft)",
                      borderColor: "var(--border)",
                      color: "var(--accent)",
                    }}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-subtle-fg pt-1">
                    {String(i + 1).padStart(2, "0")} · {meta}
                  </span>
                </div>

                {/* body */}
                <h3
                  className="mt-7 font-serif text-2xl leading-tight tracking-tight text-base-fg"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-fg">
                  {body}
                </p>

                {/* footer arrow */}
                <div className="mt-auto pt-6 flex items-center gap-1.5 text-xs font-medium text-subtle-fg group-hover:text-base-fg transition-colors">
                  <span>Learn more</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- PROMISE --------------------------- */

function Promise() {
  return (
    <section className="section border-t border-default">
      <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5">
          <p className="eyebrow">Our promise</p>
          <h2
            className="mt-4 font-serif text-4xl sm:text-5xl leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Conservative by design.
          </h2>
          <p className="mt-4 text-muted-fg max-w-md">
            Truth is a serious thing. So is admitting when you don&rsquo;t know.
            Sadaqat is built to be careful first, fast second.
          </p>
        </div>
        <div className="lg:col-span-7">
          <figure className="border-l-2 border-strong pl-6">
            <Quote className="h-6 w-6 text-subtle-fg" aria-hidden="true" />
            <blockquote
              className="mt-4 text-xl sm:text-2xl leading-snug text-base-fg font-serif italic"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              &ldquo;If we cannot verify something, we say so. We will never
              fabricate a source to support a verdict.&rdquo;
            </blockquote>
            <figcaption className="mt-6 text-sm text-muted-fg">
              The principle behind every Sadaqat decision.
            </figcaption>
          </figure>

          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6">
            {[
              ["3", "Content types on the roadmap"],
              ["100%", "Sources shown with verdict"],
              ["0", "Fabricated evidence policy"],
              ["~2s", "Median verification time"],
            ].map(([k, v]) => (
              <div key={v}>
                <dt
                  className="font-serif text-3xl sm:text-4xl leading-none tabular-nums text-base-fg"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {k}
                </dt>
                <dd className="mt-2 text-sm text-muted-fg">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- VOICES ---------------------------- */

function Voices() {
  const quotes = [
    {
      q: "I used to forward every claim to a journalist friend. Now I just paste it into Sadaqat first.",
      who: "Hira A.",
      role: "School teacher · Lahore",
    },
    {
      q: "The fact that it shows the actual sources is the whole point. That&rsquo;s what makes me trust the verdict.",
      who: "Bilal R.",
      role: "Software engineer · Karachi",
    },
    {
      q: "Finally a tool that knows the difference between a Pakistani news cycle and a global one.",
      who: "Ayesha M.",
      role: "PhD student · Islamabad",
    },
  ];

  return (
    <section className="section border-t border-default">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="eyebrow">Voices</p>
          <h2
            className="mt-4 font-serif text-4xl sm:text-5xl leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Quiet, useful, trusted.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {quotes.map(({ q, who, role }) => (
            <figure key={who} className="card card-padded flex flex-col">
              <Quote className="h-5 w-5 text-subtle-fg" aria-hidden="true" />
              <blockquote className="mt-4 text-base leading-relaxed text-base-fg">
                &ldquo;{q}&rdquo;
              </blockquote>
              <figcaption className="mt-6 pt-5 border-t border-default">
                <div className="text-sm font-medium text-base-fg">{who}</div>
                <div className="text-xs text-subtle-fg mt-0.5">{role}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------- FAQ ----------------------------- */

function Faq() {
  const items = [
    {
      q: "Is Sadaqat free to use?",
      a: "Yes. The free tier includes 10 verifications per day plus unlimited chatbot Q&A. Paid plans raise the daily limit and unlock priority queueing.",
    },
    {
      q: "Where does the evidence come from?",
      a: "We ground every verdict in Wikipedia and live news search results. Sources are shown next to the verdict so you can read them yourself.",
    },
    {
      q: "What happens to the content I upload?",
      a: "Your verifications are private to your account. We don\u2019t sell or share uploaded text, and we don\u2019t train external models on it.",
    },
    {
      q: "Can Sadaqat be wrong?",
      a: "Yes — that\u2019s why we always show a confidence score and the sources. Treat it as a research assistant, not a final authority.",
    },
  ];

  return (
    <section className="section border-t border-default">
      <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4">
          <p className="eyebrow">Questions</p>
          <h2
            className="mt-4 font-serif text-4xl sm:text-5xl leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Still wondering?
          </h2>
          <p className="mt-4 text-muted-fg">
            Short, honest answers. If something else is on your mind,{" "}
            <Link
              href="/contact"
              className="text-base-fg underline-offset-4 hover:underline"
            >
              get in touch
            </Link>
            .
          </p>
        </div>
        <div className="lg:col-span-8">
          <dl className="border-t border-default">
            {items.map(({ q, a }) => (
              <div
                key={q}
                className="grid grid-cols-1 sm:grid-cols-12 gap-4 py-6 border-b border-default"
              >
                <dt className="sm:col-span-5 text-base font-semibold tracking-tight text-base-fg">
                  {q}
                </dt>
                <dd className="sm:col-span-7 text-sm leading-relaxed text-muted-fg">
                  {a}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------- CTA BANNER ------------------------- */

function CtaBanner() {
  return (
    <section className="section">
      <div className="container-page">
        <div
          className="relative overflow-hidden rounded-2xl border border-default"
          style={{ background: "var(--text)" }}
        >
          {/* soft accent glow */}
          <div
            className="pointer-events-none absolute -top-32 -right-32 h-80 w-80 rounded-full opacity-40 blur-3xl"
            style={{ background: "var(--accent)" }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full opacity-20 blur-3xl"
            style={{ background: "var(--accent)" }}
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 p-8 sm:p-12 lg:p-16">
            <div className="lg:col-span-7">
              <p
                className="text-xs uppercase tracking-wider font-medium"
                style={{ color: "var(--text-inverse)", opacity: 0.6 }}
              >
                Get started
              </p>
              <h3
                className="mt-4 font-serif text-3xl sm:text-4xl md:text-5xl leading-tight tracking-tight"
                style={{
                  fontFamily: "var(--font-serif)",
                  color: "var(--text-inverse)",
                }}
              >
                Stop guessing.
                <br />
                <span className="italic" style={{ opacity: 0.7 }}>
                  Start verifying.
                </span>
              </h3>
              <p
                className="mt-5 max-w-lg text-base leading-relaxed"
                style={{ color: "var(--text-inverse)", opacity: 0.7 }}
              >
                Try Sadaqat on a piece of content right now. The free tier is
                generous — no credit card needed, and your first verification
                takes under two seconds.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link href="/upload/content" className="btn btn-accent btn-lg">
                  Verify content
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="btn btn-lg"
                  style={{
                    background: "transparent",
                    color: "var(--text-inverse)",
                    borderColor: "rgba(255,255,255,0.25)",
                  }}
                >
                  See pricing
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:pl-10 lg:ml-2"
              style={{ borderColor: "rgba(255,255,255,0.12)" }}>
              <p
                className="text-xs uppercase tracking-wider font-medium"
                style={{ color: "var(--text-inverse)", opacity: 0.6 }}
              >
                Included on the free tier
              </p>
              <ul className="mt-5 space-y-3.5">
                {[
                  "10 text verifications per day",
                  "Unlimited VerifyBot chat",
                  "Full source citations",
                  "Verification history",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed"
                    style={{ color: "var(--text-inverse)", opacity: 0.85 }}
                  >
                    <CheckCircle2
                      className="h-4 w-4 mt-0.5 shrink-0"
                      style={{ color: "var(--accent)" }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
