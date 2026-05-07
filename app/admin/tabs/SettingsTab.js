"use client";

import { Info } from "lucide-react";

export default function SettingsTab({
  loadingSettings,
  systemSettings,
  settingsFormData,
  setSettingsFormData,
  handleSettingsUpdate,
  fetchSystemLogs,
  systemLogs,
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Settings */}
      <section className="card">
        <div className="p-5 border-b border-default">
          <h2 className="text-base font-semibold tracking-tight text-base-fg">
            System settings
          </h2>
          <p className="text-xs text-muted-fg mt-1">
            Tune limits and approvals.
          </p>
        </div>

        <div className="p-5 space-y-5">
          {loadingSettings ? (
            <p className="text-sm text-muted-fg py-6 text-center">Loading…</p>
          ) : systemSettings ? (
            <>
              {[
                { label: "Max file size (MB)",   key: "maxFileSize",   def: 25 },
                { label: "OTP expiry (minutes)", key: "otpExpiry",     def: 10 },
                { label: "Session expiry (days)",key: "sessionExpiry", def: 7 },
              ].map(({ label, key, def }) => (
                <div key={key}>
                  <label className="label" htmlFor={key}>
                    {label}
                  </label>
                  <input
                    id={key}
                    type="number"
                    value={settingsFormData[key] ?? def}
                    onChange={(e) =>
                      setSettingsFormData({
                        ...settingsFormData,
                        [key]: parseInt(e.target.value) || def,
                      })
                    }
                    className="field tabular-nums"
                  />
                </div>
              ))}

              <div className="space-y-3 pt-2">
                {[
                  { label: "Auto-approve verifications", key: "autoApproveVerifications" },
                  { label: "Require admin approval",     key: "requireAdminApproval" },
                ].map(({ label, key }) => (
                  <label
                    key={key}
                    className="flex items-center gap-3 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={settingsFormData[key] || false}
                      onChange={(e) =>
                        setSettingsFormData({
                          ...settingsFormData,
                          [key]: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded"
                      style={{ accentColor: "var(--text)" }}
                    />
                    <span className="text-sm text-base-fg">{label}</span>
                  </label>
                ))}
              </div>

              <button
                type="button"
                onClick={handleSettingsUpdate}
                className="btn btn-primary btn-lg w-full justify-center"
              >
                Save changes
              </button>
            </>
          ) : (
            <p className="text-sm text-muted-fg py-6 text-center">
              Settings unavailable.
            </p>
          )}
        </div>
      </section>

      {/* Logs */}
      <section className="card flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-default">
          <h2 className="text-base font-semibold tracking-tight text-base-fg">
            System logs
          </h2>
          <button onClick={fetchSystemLogs} className="btn btn-secondary btn-sm">
            Refresh
          </button>
        </div>

        <div className="p-5 flex-1">
          {systemLogs.length === 0 ? (
            <p className="text-sm text-muted-fg py-12 text-center">
              No logs available.
            </p>
          ) : (
            <ul className="divide-y divide-default border-y border-default max-h-[420px] overflow-y-auto">
              {systemLogs.map((log) => (
                <li key={log.id || log.timestamp} className="py-3 flex items-start gap-3 text-sm">
                  <Info className="h-4 w-4 mt-0.5 text-subtle-fg shrink-0" />
                  <div>
                    <p className="text-base-fg leading-relaxed">{log.message}</p>
                    <p className="text-xs text-subtle-fg mt-0.5 tabular-nums">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : "—"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
