"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  X,
} from "lucide-react";

const STATUS_BADGE = {
  pending:  "badge-warning",
  approved: "badge-success",
  rejected: "badge-danger",
};

function fmt(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function SubscriptionsTab() {
  const [subs, setSubs] = useState([]);
  const [statusCounts, setStatusCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPlan, setFilterPlan] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page] = useState(1);

  const [proofSub, setProofSub] = useState(null);
  const [actionSub, setActionSub] = useState(null);
  const [actionType, setActionType] = useState("");
  const [actionNote, setActionNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");

  const fetchSubs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: filterStatus,
        plan: filterPlan,
        sort,
        page,
      });
      const res = await fetch(`/api/admin/subscriptions?${params}`);
      const data = await res.json();
      if (res.ok) {
        setSubs(data.subscriptions || []);
        setTotal(data.total || 0);
        setStatusCounts(data.statusCounts || {});
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus, filterPlan, sort, page]);

  const openAction = (sub, type) => {
    setActionSub(sub);
    setActionType(type);
    setActionNote("");
    setActionError("");
  };

  const submitAction = async () => {
    if (actionType === "reject" && !actionNote.trim()) {
      setActionError("Please add a reason.");
      return;
    }
    setSubmitting(true);
    setActionError("");
    try {
      const res = await fetch(`/api/admin/subscriptions/${actionSub._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: actionType, note: actionNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "Action failed.");
        return;
      }
      setActionSub(null);
      fetchSubs();
    } catch {
      setActionError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-base-fg">
            Subscription requests
          </h2>
          <p className="text-sm text-muted-fg mt-1">
            Review payment proofs and manage user plans.
          </p>
        </div>
        <button onClick={fetchSubs} className="btn btn-secondary btn-sm">
          Refresh
        </button>
      </div>

      {/* Counts */}
      <div className="grid grid-cols-3 gap-px bg-default border border-default rounded-md overflow-hidden">
        {[
          { label: "Pending",  count: statusCounts.pending  || 0, Icon: Clock },
          { label: "Approved", count: statusCounts.approved || 0, Icon: CheckCircle2 },
          { label: "Rejected", count: statusCounts.rejected || 0, Icon: XCircle },
        ].map(({ label, count, Icon }) => (
          <div key={label} className="bg-surface p-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider font-medium text-subtle-fg">
                {label}
              </p>
              <p
                className="font-serif text-3xl tabular-nums leading-none mt-2"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {count}
              </p>
            </div>
            <Icon className="h-5 w-5 text-subtle-fg" />
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card card-padded flex flex-wrap items-center gap-3">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="field"
          style={{ height: "2rem", width: "auto" }}
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          value={filterPlan}
          onChange={(e) => setFilterPlan(e.target.value)}
          className="field"
          style={{ height: "2rem", width: "auto" }}
        >
          <option value="all">All plans</option>
          <option value="standard">Standard</option>
          <option value="premium">Premium</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="field"
          style={{ height: "2rem", width: "auto" }}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
        <span className="ml-auto text-xs text-subtle-fg">{total} total</span>
      </div>

      {/* Table */}
      <section className="card overflow-hidden">
        {loading ? (
          <p className="text-sm text-muted-fg py-12 text-center">Loading…</p>
        ) : subs.length === 0 ? (
          <div className="text-center py-12">
            <CreditCard className="mx-auto h-8 w-8 text-subtle-fg" />
            <p className="mt-3 text-sm text-muted-fg">No subscriptions found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-default text-left text-xs text-subtle-fg uppercase tracking-wider">
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-5 py-3 font-medium">Plan</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Submitted</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-default">
                {subs.map((sub) => (
                  <tr key={sub._id} className="hover:bg-surface-2">
                    <td className="px-5 py-3">
                      <p className="text-base-fg font-medium">{sub.username}</p>
                      <p className="text-xs text-muted-fg truncate max-w-[200px]">
                        {sub.email}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <span className="badge">{sub.plan}</span>
                    </td>
                    <td className="px-5 py-3 text-base-fg tabular-nums">
                      PKR {sub.amount?.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-muted-fg text-xs tabular-nums">
                      {fmt(sub.submittedAt)}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`badge ${STATUS_BADGE[sub.status] || ""}`}>
                        {sub.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setProofSub(sub)}
                          className="btn btn-secondary btn-sm"
                        >
                          <Eye className="h-3.5 w-3.5" /> Proof
                        </button>
                        {sub.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() => openAction(sub, "approve")}
                              className="btn btn-sm"
                              style={{
                                background: "var(--success-soft)",
                                color: "var(--success)",
                                border: "1px solid transparent",
                              }}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => openAction(sub, "reject")}
                              className="btn btn-sm"
                              style={{
                                background: "var(--danger-soft)",
                                color: "var(--danger)",
                                border: "1px solid transparent",
                              }}
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                      {sub.status === "rejected" && sub.rejectionNote && (
                        <p
                          className="mt-1 text-[11px] text-subtle-fg italic truncate max-w-[200px] ml-auto text-right"
                          title={sub.rejectionNote}
                        >
                          {sub.rejectionNote}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Proof modal */}
      {proofSub && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0"
            style={{ background: "var(--overlay)" }}
            onClick={() => setProofSub(null)}
          />
          <div className="relative card card-padded max-w-lg w-full">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold tracking-tight text-base-fg">
                Payment proof — {proofSub.username}
              </h3>
              <button
                type="button"
                onClick={() => setProofSub(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 rounded-md overflow-hidden border border-default">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/admin/subscriptions/proof/${proofSub._id}`}
                alt="Payment proof"
                className="w-full object-contain max-h-[60vh] bg-surface-2"
              />
            </div>
            <p className="mt-3 text-xs text-muted-fg">
              Plan: <span className="text-base-fg">{proofSub.plan}</span> · Amount:{" "}
              <span className="text-base-fg tabular-nums">
                PKR {proofSub.amount?.toLocaleString()}
              </span>{" "}
              · Submitted: {fmt(proofSub.submittedAt)}
            </p>
            {proofSub.status === "pending" && (
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setProofSub(null);
                    openAction(proofSub, "approve");
                  }}
                  className="btn flex-1 justify-center"
                  style={{
                    background: "var(--success-soft)",
                    color: "var(--success)",
                  }}
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProofSub(null);
                    openAction(proofSub, "reject");
                  }}
                  className="btn flex-1 justify-center"
                  style={{
                    background: "var(--danger-soft)",
                    color: "var(--danger)",
                  }}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action modal */}
      {actionSub && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0"
            style={{ background: "var(--overlay)" }}
            onClick={() => !submitting && setActionSub(null)}
          />
          <div className="relative card card-padded max-w-sm w-full">
            <div
              className="inline-flex h-10 w-10 items-center justify-center rounded-md"
              style={{
                background:
                  actionType === "approve" ? "var(--success-soft)" : "var(--danger-soft)",
                color:
                  actionType === "approve" ? "var(--success)" : "var(--danger)",
              }}
            >
              {actionType === "approve" ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <XCircle className="h-5 w-5" />
              )}
            </div>
            <h3
              className="mt-4 font-serif text-2xl leading-tight tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {actionType === "approve" ? "Approve subscription?" : "Reject subscription?"}
            </h3>
            <p className="mt-2 text-sm text-muted-fg">
              {actionType === "approve"
                ? `${actionSub.username} will get ${actionSub.plan} access for 30 days.`
                : `${actionSub.username}'s request will be declined.`}
            </p>

            {actionType === "reject" && (
              <div className="mt-4">
                <label className="label" htmlFor="reject-note">
                  Reason
                </label>
                <textarea
                  id="reject-note"
                  rows={3}
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder="e.g. Amount incorrect or screenshot unclear."
                  className="field"
                />
              </div>
            )}

            {actionError && (
              <p className="mt-3 text-sm" style={{ color: "var(--danger)" }}>
                {actionError}
              </p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => !submitting && setActionSub(null)}
                className="btn btn-secondary flex-1 justify-center"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitAction}
                disabled={submitting}
                className={`btn flex-1 justify-center ${
                  actionType === "approve" ? "btn-primary" : "btn-danger"
                }`}
              >
                {submitting
                  ? "Working…"
                  : actionType === "approve"
                  ? "Approve"
                  : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
