"use client";

import Link from "next/link";
import {
  FileText,
  Image as ImageIcon,
  Video as VideoIcon,
  ArrowUpRight,
  CheckCircle2,
  Lock,
  Clock,
} from "lucide-react";

const TYPES = [
  {
    type: "text",
    label: "Text & news",
    tagline: "Articles, posts, claims, and short documents.",
    Icon: FileText,
    badge: "Free · 10/day",
    badgeKind: "success",
    available: true,
    features: [
      "News articles and blog posts",
      "Social-media claims and captions",
      "Paste text or upload .txt",
      "AI cross-check with live news",
      "Detected entities highlighted",
    ],
  },
  {
    type: "image",
    label: "Image",
    tagline: "Detect AI-generated or manipulated photos.",
    Icon: ImageIcon,
    badge: "Coming soon",
    badgeKind: "neutral",
    available: false,
    features: [
      "Deepfake detection",
      "Compression and metadata analysis",
      "Reverse-image origin tracing",
      "Standard plan and above",
    ],
  },
  {
    type: "video",
    label: "Video",
    tagline: "Spot deepfakes and manipulated footage.",
    Icon: VideoIcon,
    badge: "Premium only · soon",
    badgeKind: "neutral",
    available: false,
    features: [
      "Frame-by-frame deepfake checks",
      "Audio-visual sync analysis",
      "Temporal artifact detection",
      "Exclusive to Premium",
    ],
  },
];

export default function ContentTypePage() {
  return (
    <div className="container-page py-10 max-w-5xl">
      <div className="mb-8">
        <Link
          href="/upload"
          className="text-sm text-muted-fg hover:text-base-fg underline-offset-4 hover:underline"
        >
          ← Back to dashboard
        </Link>
        <h1
          className="mt-3 font-serif text-4xl sm:text-5xl tracking-tight leading-tight"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Pick what to verify.
        </h1>
        <p className="mt-3 text-muted-fg max-w-xl">
          Choose the kind of content. You&rsquo;ll upload or paste it on the next step.
        </p>
      </div>

      <div className="space-y-5">
        {/* Text — primary card, full width */}
        {TYPES.filter((t) => t.type === "text").map((card) => (
          <Link
            key={card.type}
            href={`/upload/content/${card.type}`}
            className="card card-hover card-padded block"
          >
            <div className="flex flex-col sm:flex-row sm:items-start gap-6">
              <span
                className="inline-flex h-12 w-12 items-center justify-center rounded-md border border-default text-base-fg shrink-0"
                style={{ background: "var(--surface-2)" }}
              >
                <card.Icon className="h-5 w-5" />
              </span>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-semibold tracking-tight text-base-fg">
                    {card.label}
                  </h2>
                  <span className={`badge ${card.badgeKind === "success" ? "badge-success" : ""}`}>
                    {card.badge}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-fg">{card.tagline}</p>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
                  {card.features.map((f) => (
                    <div key={f} className="flex items-start gap-2">
                      <CheckCircle2
                        className="h-4 w-4 mt-0.5 shrink-0"
                        style={{ color: "var(--success)" }}
                      />
                      <span className="text-sm text-muted-fg">{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="shrink-0 sm:self-center inline-flex items-center gap-1.5 text-sm font-medium text-base-fg">
                Start verifying
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
          </Link>
        ))}

        {/* Image + Video — disabled cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {TYPES.filter((t) => t.type !== "text").map((card) => (
            <div key={card.type} className="card card-padded relative">
              <div className="flex items-start gap-4">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-default text-subtle-fg shrink-0"
                  style={{ background: "var(--surface-2)" }}
                >
                  <card.Icon className="h-4 w-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold tracking-tight text-muted-fg">
                      {card.label}
                    </h2>
                    <span className="badge">
                      <Clock className="h-3 w-3" /> {card.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-subtle-fg">{card.tagline}</p>
                </div>
              </div>

              <ul className="mt-5 space-y-2">
                {card.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-subtle-fg">
                    <Lock className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <div className="card card-padded flex items-start gap-4 mt-2">
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-default text-base-fg shrink-0"
            style={{ background: "var(--surface-2)" }}
          >
            <ImageIcon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-base-fg">
              Image and video are on the way.
            </p>
            <p className="mt-1 text-sm text-muted-fg leading-relaxed">
              We&rsquo;re building image deepfake detection and video analysis.{" "}
              <Link
                href="/pricing"
                className="text-base-fg underline-offset-4 hover:underline"
              >
                See plans
              </Link>{" "}
              to get early access when they launch.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
