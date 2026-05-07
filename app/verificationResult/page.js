"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MotionProvider, { m } from "../components/MotionProvider";
import { CheckCircle2, XCircle, AlertTriangle, HelpCircle, ExternalLink } from "lucide-react";
import ChatWidget from "../../components/ChatWidget";
import { useSession } from "../components/SessionProvider";

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(n)}
          className="text-3xl transition-transform hover:scale-110 focus:outline-none leading-none"
        >
          <span className={(hovered || value) >= n ? "text-amber-400" : "text-gray-500/30"}>★</span>
        </button>
      ))}
    </div>
  );
}

const LABEL_CONFIG = {
  REAL: {
    gradient: "linear-gradient(135deg,#10b981,#059669)",
    ring:     "bg-emerald-500/10 border-emerald-500/30",
    score:    "text-emerald-400",
    bullet:   "text-emerald-400",
    Icon:     CheckCircle2,
  },
  FAKE: {
    gradient: "linear-gradient(135deg,#f43f5e,#dc2626)",
    ring:     "bg-rose-500/10 border-rose-500/30",
    score:    "text-rose-400",
    bullet:   "text-rose-400",
    Icon:     XCircle,
  },
  MISLEADING: {
    gradient: "linear-gradient(135deg,#f59e0b,#d97706)",
    ring:     "bg-amber-500/10 border-amber-500/30",
    score:    "text-amber-400",
    bullet:   "text-amber-400",
    Icon:     AlertTriangle,
  },
  UNCERTAIN: {
    gradient: "linear-gradient(135deg,#6b7280,#4b5563)",
    ring:     "bg-gray-500/10 border-gray-500/30",
    score:    "text-gray-400",
    bullet:   "text-gray-400",
    Icon:     HelpCircle,
  },
};

const DEFAULT_ANALYSIS = [
  "The content has been analyzed by our ML model.",
  "Results are based on patterns learned from verified news datasets.",
  "For deeper insights, chat with VerifyBot below.",
];

export default function VerificationResult() {
  const router = useRouter();
  const { user } = useSession();
  const [result, setResult] = useState(null);

  // Feedback state
  const [fbRating,    setFbRating]    = useState(0);
  const [fbComment,   setFbComment]   = useState("");
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbDone,      setFbDone]      = useState(false);
  const [fbError,     setFbError]     = useState("");

  useEffect(() => {
    const raw = sessionStorage.getItem("verificationResult");
    if (raw) {
      try { setResult(JSON.parse(raw)); }
      catch { setResult(null); }
    }
  }, []);

  const submitFeedback = async () => {
    if (!fbRating) { setFbError("Please select a star rating."); return; }
    setFbError(""); setFbSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: fbRating,
          comment: fbComment,
          verificationType: "text",
          resultLabel: result?.label || "UNCERTAIN",
          confidence:  result?.confidence ?? 0,
        }),
      });
      if (res.ok) setFbDone(true);
      else {
        const d = await res.json();
        setFbError(d.error || "Failed to submit. Please try again.");
      }
    } catch { setFbError("Network error. Please try again."); }
    finally { setFbSubmitting(false); }
  };

  const status       = result?.label        || "UNCERTAIN";
  const confidence   = result?.confidence   ?? 0;
  const analysis     = result?.analysis?.length ? result.analysis : DEFAULT_ANALYSIS;
  const entities     = result?.entities     || [];
  const sources      = result?.sources      || [];
  const factVerdict  = result?.fact_verdict || "unverified";

  const cfg    = LABEL_CONFIG[status] || LABEL_CONFIG.UNCERTAIN;
  const { Icon } = cfg;

  const verificationResult = {
    label: status, confidence, explanation: analysis,
    signals: {}, sources, entities,
  };

  return (
    <MotionProvider>
      <div className="min-h-[calc(100vh-8rem)] flex flex-col overflow-x-hidden">
        <m.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="flex-grow flex justify-center items-center p-4"
        >
          <div className="w-full max-w-md glass rounded-2xl sm:rounded-3xl border border-[color:var(--glass-border)] shadow-2xl p-5 sm:p-7">

            {/* Header */}
            <div className="flex items-center mb-5 relative">
              <button
                onClick={() => router.push("/upload/content")}
                className="text-[color:var(--glass-muted)] text-xs sm:text-sm hover:text-[color:var(--glass-text)] transition"
              >
                ← Verify New
              </button>
              <h1 className="font-bold absolute left-1/2 -translate-x-1/2 text-base sm:text-lg text-[color:var(--glass-text)]">
                Verification Result
              </h1>
            </div>

            {/* Fact-check verdict banner */}
            {factVerdict === "contradicted" && (
              <m.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2.5"
              >
                <XCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                <p className="text-xs text-rose-300 leading-relaxed">
                  <span className="font-bold">Fact check failed —</span> Recent Google News headlines
                  contradict this claim.
                </p>
              </m.div>
            )}
            {factVerdict === "supported" && (
              <m.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <p className="text-xs text-emerald-300 leading-relaxed">
                  <span className="font-bold">Fact check passed —</span> Recent Google News headlines
                  support this claim.
                </p>
              </m.div>
            )}

            {/* Status badge + confidence ring */}
            <m.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.2, type: "spring", stiffness: 120 }}
              className="text-center mb-6"
            >
              <div
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl shadow-lg text-white font-bold text-lg"
                style={{ background: cfg.gradient }}
              >
                <Icon className="w-5 h-5" />
                {status}
              </div>

              <m.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
                className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center shadow-inner mt-5 border-4 ${cfg.ring}`}
              >
                <m.span
                  animate={{ rotate: [-8, 8, -8] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  className={`text-4xl font-extrabold ${cfg.score}`}
                >
                  {confidence}%
                </m.span>
              </m.div>
              <p className="mt-2 text-xs text-[color:var(--glass-muted)]">Confidence Level</p>
            </m.div>

            {/* Detected entities */}
            {entities.length > 0 && (
              <m.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.4 }}
                className="mb-5"
              >
                <h2 className="font-bold text-sm text-[color:var(--glass-text)] mb-2">
                  Detected Entities
                </h2>
                <div className="flex flex-wrap gap-2">
                  {entities.map((ent, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-lg text-xs font-semibold bg-white/10 border border-[color:var(--glass-border)] text-[color:var(--glass-text)]"
                    >
                      {ent.text}
                      <span className="ml-1 text-[color:var(--glass-muted)] font-normal">
                        {ent.type}
                      </span>
                    </span>
                  ))}
                </div>
              </m.div>
            )}

            {/* Detailed analysis */}
            <m.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.5 }}
            >
              <h2 className="font-bold text-sm text-[color:var(--glass-text)] mb-3 text-center">
                Detailed Analysis
              </h2>
              <ul className="space-y-3">
                {analysis.map((item, idx) => (
                  <m.li
                    key={idx}
                    initial={{ x: -16, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.65 + idx * 0.15, duration: 0.4 }}
                    className="flex items-start gap-3 rounded-xl bg-white/5 border border-[color:var(--glass-border)] p-3"
                  >
                    <span className={`text-sm mt-0.5 shrink-0 ${cfg.bullet}`}>✔</span>
                    <span className="text-xs text-[color:var(--glass-muted)] leading-relaxed">
                      {item}
                    </span>
                  </m.li>
                ))}
              </ul>
            </m.div>

            {/* Google News sources */}
            {sources.length > 0 && (
              <m.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.45 }}
                className="mt-5"
              >
                <h2 className="font-bold text-sm text-[color:var(--glass-text)] mb-2">
                  📰 Related News Sources
                </h2>
                <div className="space-y-2">
                  {sources.map((src, i) => (
                    <a
                      key={i}
                      href={src.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start justify-between gap-2 rounded-xl bg-white/5 border border-[color:var(--glass-border)] p-3 hover:bg-white/10 transition group"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[color:var(--glass-text)] leading-snug line-clamp-2 group-hover:text-sky-400 transition">
                          {src.title}
                        </p>
                        <p className="text-[10px] text-[color:var(--glass-muted)] mt-0.5">
                          {src.source}
                        </p>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-[color:var(--glass-muted)] shrink-0 mt-0.5" />
                    </a>
                  ))}
                </div>
              </m.div>
            )}

            {/* CTA */}
            <m.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.1, duration: 0.45 }}
              className="mt-6"
            >
              <button
                onClick={() => router.push("/chatbot")}
                className="w-full bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 text-white font-semibold py-3 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-violet-500/25 text-sm"
              >
                Chat with VerifyBot →
              </button>
            </m.div>

            <p className="text-[10px] text-[color:var(--glass-muted)] mt-4 text-center">
              {new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
            </p>

            {/* ── Feedback section (logged-in users only) ── */}
            {user && (
              <m.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4, duration: 0.45 }}
                className="mt-5 rounded-2xl border border-[color:var(--glass-border)] bg-white/3 p-4"
              >
                {fbDone ? (
                  <div className="flex flex-col items-center gap-2 py-3">
                    <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                    <p className="text-sm font-bold text-emerald-400">Thanks for your feedback!</p>
                    <p className="text-xs text-[color:var(--glass-muted)]">Your rating helps us improve Sadaqat.</p>
                  </div>
                ) : (
                  <>
                    <p className="text-xs font-bold text-[color:var(--glass-text)] text-center mb-3">How accurate was this result?</p>
                    <div className="flex justify-center mb-3">
                      <StarRating value={fbRating} onChange={setFbRating} />
                    </div>
                    <textarea
                      value={fbComment}
                      onChange={(e) => setFbComment(e.target.value)}
                      rows={2}
                      placeholder="Want to say something? (optional)"
                      className="w-full rounded-xl border border-[color:var(--field-border)] bg-[color:var(--field-bg)] text-[color:var(--glass-text)] text-xs p-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none placeholder:text-[color:var(--glass-muted)]"
                    />
                    {fbError && (
                      <p className="text-[11px] text-rose-400 mt-1.5 text-center">{fbError}</p>
                    )}
                    <button
                      onClick={submitFeedback}
                      disabled={fbSubmitting}
                      className="mt-3 w-full py-2 rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 hover:opacity-90 text-white text-xs font-bold transition disabled:opacity-50"
                    >
                      {fbSubmitting ? "Submitting…" : "Submit Feedback"}
                    </button>
                  </>
                )}
              </m.div>
            )}
          </div>
        </m.div>

        <ChatWidget verificationResult={verificationResult} />
      </div>
    </MotionProvider>
  );
}
