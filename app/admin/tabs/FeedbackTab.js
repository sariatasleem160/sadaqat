"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Star } from "lucide-react";

const TYPE_LABEL = {
  text:    "Text",
  image:   "Image",
  video:   "Video",
  general: "General",
  chatbot: "Assistant",
};

const LABEL_BADGE = {
  REAL:       "badge-success",
  FAKE:       "badge-danger",
  MISLEADING: "badge-warning",
  UNCERTAIN:  "",
};

function fmt(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Stars({ rating, size = 12 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating}/5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          width={size}
          height={size}
          style={{
            color: n <= rating ? "var(--warning)" : "var(--text-subtle)",
            fill: n <= rating ? "var(--warning)" : "none",
          }}
        />
      ))}
    </span>
  );
}

export default function FeedbackTab() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [avgRating, setAvgRating] = useState("0.0");
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const pages = Math.ceil(total / 20);

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        rating: filterRating,
        type: filterType,
        sort,
        page,
      });
      const res = await fetch(`/api/admin/feedback?${params}`);
      const data = await res.json();
      if (res.ok) {
        setFeedbacks(data.feedbacks || []);
        setTotal(data.total || 0);
        setAvgRating(data.avgRating || "0.0");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterRating, filterType, sort, page]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-base-fg">
            User feedback
          </h2>
          <p className="text-sm text-muted-fg mt-1">
            Ratings and comments from real verifications.
          </p>
        </div>
        <button onClick={fetchFeedback} className="btn btn-secondary btn-sm">
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-px bg-default border border-default rounded-md overflow-hidden">
        <div className="bg-surface p-5 sm:p-6">
          <p className="text-xs uppercase tracking-wider font-medium text-subtle-fg">
            Average rating
          </p>
          <div className="mt-3 flex items-baseline gap-3">
            <span
              className="font-serif text-4xl tabular-nums leading-none"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {avgRating}
            </span>
            <Stars rating={Math.round(parseFloat(avgRating))} size={16} />
          </div>
        </div>
        <div className="bg-surface p-5 sm:p-6">
          <p className="text-xs uppercase tracking-wider font-medium text-subtle-fg">
            Total reviews
          </p>
          <p
            className="mt-3 font-serif text-4xl tabular-nums leading-none"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            {total}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card card-padded flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setFilterRating("all");
              setPage(1);
            }}
            className={`btn btn-sm ${filterRating === "all" ? "btn-primary" : "btn-secondary"}`}
          >
            All
          </button>
          {[5, 4, 3, 2, 1].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setFilterRating(String(r));
                setPage(1);
              }}
              className={`btn btn-sm ${
                filterRating === String(r) ? "btn-primary" : "btn-secondary"
              }`}
            >
              {r}★
            </button>
          ))}
        </div>

        <select
          value={filterType}
          onChange={(e) => {
            setFilterType(e.target.value);
            setPage(1);
          }}
          className="field"
          style={{ height: "2rem", width: "auto" }}
        >
          <option value="all">All types</option>
          <option value="text">Text</option>
          <option value="image">Image</option>
          <option value="video">Video</option>
          <option value="chatbot">Assistant</option>
          <option value="general">General</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="field"
          style={{ height: "2rem", width: "auto" }}
        >
          <option value="newest">Newest first</option>
          <option value="rating_high">Rating: high → low</option>
          <option value="rating_low">Rating: low → high</option>
        </select>

        <span className="ml-auto text-xs text-subtle-fg">{total} reviews</span>
      </div>

      {/* Cards */}
      {loading ? (
        <p className="text-sm text-muted-fg py-12 text-center">Loading…</p>
      ) : feedbacks.length === 0 ? (
        <div className="card card-padded text-center py-12">
          <MessageSquare className="mx-auto h-8 w-8 text-subtle-fg" />
          <p className="mt-3 text-sm text-muted-fg">No feedback found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-default border border-default rounded-xl overflow-hidden">
          {feedbacks.map((fb) => (
            <article key={fb._id} className="bg-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md text-sm font-semibold text-base-fg shrink-0"
                    style={{
                      background: "var(--surface-2)",
                      border: "1px solid var(--border)",
                    }}
                  >
                    {fb.username?.[0]?.toUpperCase() || "U"}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-base-fg truncate">
                      {fb.username || "User"}
                    </p>
                    <p className="text-xs text-subtle-fg truncate">{fb.email}</p>
                  </div>
                </div>
                <Stars rating={fb.rating} />
              </div>

              <p
                className={`mt-4 text-sm leading-relaxed ${
                  fb.comment ? "text-base-fg" : "italic text-subtle-fg"
                }`}
              >
                {fb.comment || "No comment provided."}
              </p>

              <div className="mt-4 pt-3 border-t border-default flex flex-wrap items-center gap-2 text-xs">
                <span className="badge">
                  {TYPE_LABEL[fb.verificationType] || fb.verificationType || "—"}
                </span>
                <span className={`badge ${LABEL_BADGE[fb.resultLabel] || ""}`}>
                  {fb.resultLabel || "—"}
                </span>
                <span className="text-subtle-fg tabular-nums">
                  {fb.confidence}% confidence
                </span>
                <span className="ml-auto text-subtle-fg tabular-nums">
                  {fmt(fb.createdAt)}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn btn-secondary btn-sm"
          >
            ← Prev
          </button>
          <span className="text-xs text-muted-fg tabular-nums">
            Page {page} of {pages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page === pages}
            className="btn btn-secondary btn-sm"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
