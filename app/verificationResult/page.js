"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  ArrowUpRight,
  Star,
} from "lucide-react";
import ChatWidget from "../../components/ChatWidget";
import { useSession } from "../components/SessionProvider";

const LABEL_CONFIG = {
  REAL: {
    badgeClass: "badge-success",
    color: "var(--success)",
    soft: "var(--success-soft)",
    Icon: CheckCircle2,
  },
  FAKE: {
    badgeClass: "badge-danger",
    color: "var(--danger)",
    soft: "var(--danger-soft)",
    Icon: XCircle,
  },
  MISLEADING: {
    badgeClass: "badge-warning",
    color: "var(--warning)",
    soft: "var(--warning-soft)",
    Icon: AlertTriangle,
  },
  UNCERTAIN: {
    badgeClass: "badge",
    color: "var(--text-muted)",
    soft: "var(--surface-2)",
    Icon: HelpCircle,
  },
};

const DEFAULT_ANALYSIS = [
  "The content has been analyzed by our model.",
  "Results are based on patterns learned from verified news datasets.",
  "For more, ask the assistant below.",
];

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1.5" role="radiogroup" aria-label="Rate this result">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = (hovered || value) >= n;
        return (
          <button
            key={n}
            type="button"
            onMouseEnter={() => setHovered(n)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(n)}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            className="rounded-md p-1 hover:bg-surface-2 transition-colors"
          >
            <Star
              className="h-5 w-5"
              style={{
                color: filled ? "var(--warning)" : "var(--text-subtle)",
                fill: filled ? "var(--warning)" : "none",
              }}
            />
          </button>
        );
      })}
    </div>
  );
}

export default function VerificationResult() {
  const router = useRouter();
  const { user } = useSession();
  const [result, setResult] = useState(null);

  const [fbRating, setFbRating] = useState(0);
  const [fbComment, setFbComment] = useState("");
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbDone, setFbDone] = useState(false);
  const [fbError, setFbError] = useState("");

  useEffect(() => {
    const raw = sessionStorage.getItem("verificationResult");
    if (!raw) return;
    try {
      setResult(JSON.parse(raw));
    } catch {
      setResult(null);
    }
  }, []);

  const submitFeedback = async () => {
    if (!fbRating) {
      setFbError("Pick a star rating first.");
      return;
    }
    setFbError("");
    setFbSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: fbRating,
          comment: fbComment,
          verificationType: "text",
          resultLabel: result?.label || "UNCERTAIN",
          confidence: result?.confidence ?? 0,
        }),
      });
      if (res.ok) setFbDone(true);
      else {
        const d = await res.json();
        setFbError(d.error || "Couldn’t submit. Please try again.");
      }
    } catch {
      setFbError("Network error. Please try again.");
    } finally {
      setFbSubmitting(false);
    }
  };

  const status      = result?.label        || "UNCERTAIN";
  const confidence  = result?.confidence   ?? 0;
  const analysis    = result?.analysis?.length ? result.analysis : DEFAULT_ANALYSIS;
  const entities    = result?.entities     || [];
  const sources     = result?.sources      || [];
  const factVerdict = result?.fact_verdict || "unverified";

  const cfg = LABEL_CONFIG[status] || LABEL_CONFIG.UNCERTAIN;
  const Icon = cfg.Icon;

  const verificationResult = {
    label: status,
    confidence,
    explanation: analysis,
    signals: {},
    sources,
    entities,
  };

  return (
    <div className="container-page py-10 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <Link
          href="/upload/content"
          className="text-sm text-muted-fg hover:text-base-fg underline-offset-4 hover:underline"
        >
          ← Verify something else
        </Link>
        <span className="text-xs text-subtle-fg">
          {new Date().toLocaleString("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </span>
      </div>

      {/* Verdict block */}
      <section className="card card-padded">
        <p className="eyebrow">Verdict</p>

        <div className="mt-5 flex flex-col sm:flex-row sm:items-end gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <span className={`badge ${cfg.badgeClass}`}>
                <Icon className="h-3.5 w-3.5" /> {status}
              </span>
              {factVerdict === "supported" && (
                <span className="badge badge-success">Cross-checked: supported</span>
              )}
              {factVerdict === "contradicted" && (
                <span className="badge badge-danger">Cross-checked: contradicted</span>
              )}
            </div>
            <h1
              className="mt-4 font-serif text-4xl sm:text-5xl tracking-tight leading-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {status === "REAL" && "Looks real."}
              {status === "FAKE" && "Likely fake."}
              {status === "MISLEADING" && "Misleading framing."}
              {status === "UNCERTAIN" && "Unverified."}
            </h1>
            <p className="mt-3 text-muted-fg max-w-prose">
              Confidence and the reasoning are below. Sources we relied on are
              linked at the bottom — open them and check for yourself.
            </p>
          </div>

          {/* Confidence dial */}
          <div className="text-center sm:text-right shrink-0">
            <div
              className="font-serif text-6xl sm:text-7xl leading-none tabular-nums tracking-tight"
              style={{ fontFamily: "var(--font-serif)", color: cfg.color }}
            >
              {Math.round(confidence)}%
            </div>
            <p className="mt-1 text-xs text-subtle-fg uppercase tracking-wider">
              Confidence
            </p>
          </div>
        </div>
      </section>

      {/* Reasoning */}
      <section className="mt-6 card card-padded">
        <p className="eyebrow">Reasoning</p>
        <ul className="mt-5 space-y-3">
          {analysis.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3 text-sm">
              <span
                className="font-serif text-base leading-none tabular-nums w-6 shrink-0 text-subtle-fg"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="text-base-fg leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Entities */}
      {entities.length > 0 && (
        <section className="mt-6 card card-padded">
          <p className="eyebrow">Entities detected</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {entities.map((ent, i) => (
              <span key={i} className="badge">
                <span className="text-base-fg">{ent.text}</span>
                <span className="text-subtle-fg">{ent.type}</span>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Sources */}
      {sources.length > 0 && (
        <section className="mt-6 card card-padded">
          <p className="eyebrow">Sources we read</p>
          <ul className="mt-5 divide-y divide-default border-y border-default">
            {sources.map((src, i) => (
              <li key={i}>
                <a
                  href={src.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-4 py-3.5 hover:bg-surface-2 px-2 -mx-2 rounded-md transition-colors group"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-base-fg leading-snug line-clamp-2 group-hover:underline underline-offset-4">
                      {src.title}
                    </p>
                    <p className="mt-1 text-xs text-subtle-fg">{src.source}</p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-subtle-fg shrink-0 mt-1" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* CTA */}
      <section className="mt-6 card card-padded flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-base-fg">
            Want a deeper read?
          </p>
          <p className="text-sm text-muted-fg mt-1">
            Ask the Sadaqat assistant — it explains using only the evidence above.
          </p>
        </div>
        <button
          onClick={() => router.push("/chatbot")}
          className="btn btn-primary btn-lg shrink-0"
        >
          Open assistant
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </section>

      {/* Feedback */}
      {user && (
        <section className="mt-6 card card-padded">
          {fbDone ? (
            <div className="text-center py-6">
              <CheckCircle2
                className="mx-auto h-8 w-8"
                style={{ color: "var(--success)" }}
              />
              <p
                className="mt-3 font-serif text-2xl tracking-tight"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Thanks for the feedback.
              </p>
              <p className="text-sm text-muted-fg mt-1">
                It helps Sadaqat improve.
              </p>
            </div>
          ) : (
            <>
              <p className="eyebrow">How accurate was this?</p>
              <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <StarRating value={fbRating} onChange={setFbRating} />
                <span className="text-sm text-subtle-fg">
                  {fbRating ? `${fbRating}/5` : "Not rated yet"}
                </span>
              </div>
              <textarea
                value={fbComment}
                onChange={(e) => setFbComment(e.target.value)}
                rows={3}
                placeholder="Anything to add? (optional)"
                className="field mt-4"
              />
              {fbError && (
                <p className="mt-2 text-sm" style={{ color: "var(--danger)" }}>
                  {fbError}
                </p>
              )}
              <button
                onClick={submitFeedback}
                disabled={fbSubmitting}
                className="mt-4 btn btn-secondary btn-sm"
              >
                {fbSubmitting ? "Sending…" : "Send feedback"}
              </button>
            </>
          )}
        </section>
      )}

      <ChatWidget verificationResult={verificationResult} />
    </div>
  );
}
