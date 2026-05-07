"use client";

import { CheckCircle2, XCircle, Clock } from "lucide-react";

export default function ModerationTab({
  fetchVerifications,
  loadingVerifications,
  verifications,
  handleVerificationStatusChange,
}) {
  const pending = verifications.filter((v) => v.status === "pending");

  return (
    <section className="card">
      <div className="flex items-center justify-between p-5 border-b border-default">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-base-fg">
            Content moderation
          </h2>
          <p className="text-xs text-muted-fg mt-1">
            {pending.length} item{pending.length !== 1 ? "s" : ""} awaiting review.
          </p>
        </div>
        <button onClick={fetchVerifications} className="btn btn-secondary btn-sm">
          Refresh
        </button>
      </div>

      <div className="p-5">
        {loadingVerifications ? (
          <p className="text-sm text-muted-fg py-8 text-center">Loading…</p>
        ) : pending.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle2
              className="mx-auto h-8 w-8"
              style={{ color: "var(--success)" }}
            />
            <p className="mt-3 text-sm text-muted-fg">All caught up.</p>
          </div>
        ) : (
          <ul className="divide-y divide-default border-y border-default">
            {pending.map((v) => (
              <li key={v._id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="badge">{v.type || "unknown"}</span>
                  <span className="badge badge-warning">Pending</span>
                  <span className="text-xs text-subtle-fg flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {v.createdAt ? new Date(v.createdAt).toLocaleString() : "—"}
                  </span>
                  <span className="text-xs text-muted-fg">
                    by{" "}
                    <span className="text-base-fg">
                      {v.userEmail || "Unknown"}
                    </span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleVerificationStatusChange(v._id, "approved")}
                    className="btn btn-sm"
                    style={{
                      background: "var(--success-soft)",
                      color: "var(--success)",
                      border: "1px solid transparent",
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerificationStatusChange(v._id, "rejected")}
                    className="btn btn-sm"
                    style={{
                      background: "var(--danger-soft)",
                      color: "var(--danger)",
                      border: "1px solid transparent",
                    }}
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerificationStatusChange(v._id, "completed")}
                    className="btn btn-secondary btn-sm"
                  >
                    Mark complete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
