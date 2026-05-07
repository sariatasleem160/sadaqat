"use client";

import { useState } from "react";
import { useSession } from "../components/SessionProvider";
import { CheckCircle2, Star, Sparkles } from "lucide-react";

const CATEGORIES = [
  { value: "general", label: "General" },
  { value: "text",    label: "Text verification" },
  { value: "image",   label: "Image verification" },
  { value: "video",   label: "Video verification" },
  { value: "chatbot", label: "Assistant" },
];

function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  const labels = ["", "Poor", "Fair", "Good", "Great", "Excellent"];
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => {
          const filled = (hovered || value) >= n;
          return (
            <button
              key={n}
              type="button"
              onMouseEnter={() => setHovered(n)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => onChange(n)}
              className="rounded-md p-1 hover:bg-surface-2 transition-colors"
              aria-label={`${n} star`}
            >
              <Star
                className="h-6 w-6"
                style={{
                  color: filled ? "var(--warning)" : "var(--text-subtle)",
                  fill: filled ? "var(--warning)" : "none",
                }}
              />
            </button>
          );
        })}
      </div>
      <p className="text-sm text-muted-fg">
        {labels[hovered || value] || "Tap a star"}
      </p>
    </div>
  );
}

export default function FeedbackPage() {
  const { user } = useSession();
  const [rating,    setRating]    = useState(0);
  const [category,  setCategory]  = useState("general");
  const [comment,   setComment]   = useState("");
  const [loading,   setLoading]   = useState(false);
  const [done,      setDone]      = useState(false);
  const [error,     setError]     = useState("");

  const handleSubmit = async () => {
    if (!rating) {
      setError("Pick a star rating first.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          comment,
          verificationType: category,
          resultLabel: "UNCERTAIN",
          confidence: 0,
        }),
      });
      if (res.ok) setDone(true);
      else {
        const d = await res.json();
        setError(d.error || "Couldn’t submit. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page py-10 max-w-2xl">
      <div className="mb-8">
        <p className="eyebrow">Feedback</p>
        <h1
          className="mt-3 font-serif text-4xl sm:text-5xl tracking-tight leading-tight"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Tell us what you think.
        </h1>
        <p className="mt-3 text-muted-fg">
          A real human reads every submission. It directly shapes what we build next.
        </p>
      </div>

      {done ? (
        <div className="card card-padded text-center py-12">
          <CheckCircle2
            className="mx-auto h-10 w-10"
            style={{ color: "var(--success)" }}
          />
          <h2
            className="mt-5 font-serif text-3xl leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Thank you{user?.username ? `, ${user.username}` : ""}.
          </h2>
          <p className="mt-3 text-muted-fg max-w-sm mx-auto">
            Your feedback has been recorded. It really does make Sadaqat better.
          </p>
          <button
            type="button"
            onClick={() => {
              setDone(false);
              setRating(0);
              setComment("");
              setCategory("general");
            }}
            className="btn btn-secondary btn-sm mt-8"
          >
            Send another
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="card card-padded">
            <p className="eyebrow">Overall experience</p>
            <div className="mt-5">
              <StarPicker value={rating} onChange={setRating} />
            </div>
          </div>

          <div className="card card-padded space-y-5">
            <div>
              <label className="label">What are you rating?</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCategory(c.value)}
                    className={`btn btn-sm ${
                      category === c.value ? "btn-primary" : "btn-secondary"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="comment" className="label">
                Comments <span className="text-subtle-fg font-normal">(optional)</span>
              </label>
              <textarea
                id="comment"
                rows={5}
                value={comment}
                maxLength={1000}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What's on your mind?"
                className="field"
              />
              <p className="mt-1.5 text-xs text-subtle-fg text-right tabular-nums">
                {comment.length} / 1000
              </p>
            </div>
          </div>

          {error && (
            <p className="text-sm" style={{ color: "var(--danger)" }}>
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || !rating}
            className="btn btn-primary btn-lg w-full justify-center"
          >
            {loading ? "Sending…" : "Send feedback"}
          </button>

          <div className="card card-padded flex items-start gap-4">
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-default text-base-fg shrink-0"
              style={{ background: "var(--surface-2)" }}
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <p className="text-sm text-muted-fg leading-relaxed">
              You can also leave feedback right after a verification result —
              it automatically attaches the verdict for richer context.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
