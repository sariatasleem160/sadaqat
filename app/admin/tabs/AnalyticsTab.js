"use client";

import { Image as ImageIcon, Video as VideoIcon, FileText } from "lucide-react";

export default function AnalyticsTab({
  fetchVerifications,
  loadingVerifications,
  verificationStats,
  verifications,
}) {
  return (
    <div className="space-y-6">
      <section className="card">
        <div className="flex items-center justify-between p-6 border-b border-default">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-base-fg">
              Verification analytics
            </h2>
            <p className="text-sm text-muted-fg mt-1">
              Volume and breakdown across content types.
            </p>
          </div>
          <button onClick={fetchVerifications} className="btn btn-secondary btn-sm">
            Refresh
          </button>
        </div>

        <div className="p-6 space-y-6">
          {loadingVerifications ? (
            <p className="text-sm text-muted-fg py-6 text-center">Loading…</p>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-default border border-default rounded-md overflow-hidden">
                {[
                  { label: "Total",     value: verificationStats?.total     || 0 },
                  { label: "Pending",   value: verificationStats?.pending   || 0 },
                  { label: "Completed", value: verificationStats?.completed || 0 },
                  { label: "Failed",    value: verificationStats?.failed    || 0 },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-surface p-5">
                    <p className="text-xs uppercase tracking-wider font-medium text-subtle-fg">
                      {label}
                    </p>
                    <p
                      className="font-serif text-4xl tabular-nums leading-none mt-3"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {verificationStats?.byType && (
                <div>
                  <p className="eyebrow">By content type</p>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-px bg-default border border-default rounded-md overflow-hidden">
                    {[
                      { type: "Text",  value: verificationStats.byType.text,  Icon: FileText },
                      { type: "Image", value: verificationStats.byType.image, Icon: ImageIcon },
                      { type: "Video", value: verificationStats.byType.video, Icon: VideoIcon },
                    ].map(({ type, value, Icon }) => (
                      <div
                        key={type}
                        className="bg-surface p-5 flex items-center justify-between"
                      >
                        <div>
                          <p className="text-xs uppercase tracking-wider font-medium text-subtle-fg">
                            {type}
                          </p>
                          <p
                            className="font-serif text-3xl tabular-nums leading-none mt-2"
                            style={{ fontFamily: "var(--font-serif)" }}
                          >
                            {value || 0}
                          </p>
                        </div>
                        <Icon className="h-5 w-5 text-subtle-fg" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section className="card">
        <div className="p-6 border-b border-default">
          <h3 className="text-xl font-semibold tracking-tight text-base-fg">
            Recent verifications
          </h3>
        </div>

        {loadingVerifications ? (
          <p className="text-sm text-muted-fg py-8 text-center">Loading…</p>
        ) : verifications.length === 0 ? (
          <p className="text-sm text-muted-fg py-8 text-center">No verifications yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-default text-left text-xs text-subtle-fg uppercase tracking-wider">
                  <th className="px-6 py-3.5 font-medium">Type</th>
                  <th className="px-6 py-3.5 font-medium">Status</th>
                  <th className="px-6 py-3.5 font-medium">User</th>
                  <th className="px-6 py-3.5 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-default">
                {verifications.slice(0, 10).map((v) => {
                  const status = v.status || "pending";
                  const cls =
                    status === "completed"
                      ? "badge-success"
                      : status === "pending"
                      ? "badge-warning"
                      : "badge-danger";
                  return (
                    <tr key={v._id} className="hover:bg-surface-2">
                      <td className="px-6 py-3.5 capitalize text-base-fg">{v.type || "—"}</td>
                      <td className="px-6 py-3.5">
                        <span className={`badge ${cls}`}>{status}</span>
                      </td>
                      <td className="px-6 py-3.5 text-muted-fg truncate max-w-[200px]">
                        {v.userEmail || "—"}
                      </td>
                      <td className="px-6 py-3.5 text-muted-fg text-xs tabular-nums">
                        {v.createdAt ? new Date(v.createdAt).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
