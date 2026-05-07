"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  Users,
  ShieldCheck,
  BarChart3,
  Settings,
  FileCheck2,
  Star,
  CreditCard,
  LayoutDashboard,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Trash2,
  AlertTriangle,
  Clock,
} from "lucide-react";

const AnalyticsTab = dynamic(() => import("./tabs/AnalyticsTab"), {
  loading: () => <TabFallback label="Loading analytics…" />,
});
const ModerationTab = dynamic(() => import("./tabs/ModerationTab"), {
  loading: () => <TabFallback label="Loading moderation…" />,
});
const SettingsTab = dynamic(() => import("./tabs/SettingsTab"), {
  loading: () => <TabFallback label="Loading settings…" />,
});
const SubscriptionsTab = dynamic(() => import("./tabs/SubscriptionsTab"), {
  loading: () => <TabFallback label="Loading subscriptions…" />,
});
const FeedbackTab = dynamic(() => import("./tabs/FeedbackTab"), {
  loading: () => <TabFallback label="Loading feedback…" />,
});

function TabFallback({ label }) {
  return (
    <div className="card card-padded text-sm text-muted-fg">{label}</div>
  );
}

const NAV = [
  { id: null,             label: "Overview",      Icon: LayoutDashboard, group: "Main" },
  { id: "overview",       label: "Users",         Icon: Users,           group: "Manage" },
  { id: "analytics",      label: "Analytics",     Icon: BarChart3,       group: "Manage" },
  { id: "moderation",     label: "Moderation",    Icon: ShieldCheck,     group: "Manage" },
  { id: "subscriptions",  label: "Subscriptions", Icon: CreditCard,      group: "Manage" },
  { id: "feedback",       label: "Feedback",      Icon: Star,            group: "Manage" },
  { id: "settings",       label: "Settings",      Icon: Settings,        group: "System" },
];

export default function AdminDashboardClient({ user }) {
  const [stats, setStats]                     = useState(null);
  const [users, setUsers]                     = useState([]);
  const [loadingStats, setLoadingStats]       = useState(true);
  const [activeTab, setActiveTab]             = useState(null);
  const [verifications, setVerifications]     = useState([]);
  const [verificationStats, setVerificationStats] = useState(null);
  const [loadingVerifications, setLoadingVerifications] = useState(false);
  const [systemSettings, setSystemSettings]   = useState(null);
  const [systemLogs, setSystemLogs]           = useState([]);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [settingsFormData, setSettingsFormData] = useState({});
  const [sidebarOpen, setSidebarOpen]         = useState(false);
  const [collapsed, setCollapsed]             = useState(false);
  const [deleteTarget, setDeleteTarget]       = useState(null);
  const [deleting, setDeleting]               = useState(false);

  useEffect(() => {
    fetchStats();
    fetchUsers();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (res.ok) setStats(data);
    } catch (e) { console.error(e); }
    finally { setLoadingStats(false); }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (res.ok) setUsers(data.users || []);
    } catch (e) { console.error(e); }
  };

  const handleRoleChange = async (email, newRole) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role: newRole }),
      });
      if (res.ok) {
        fetchUsers();
        fetchStats();
      } else alert("Failed to update user role");
    } catch (e) {
      console.error(e);
      alert("Error updating user role");
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: deleteTarget }),
      });
      const data = await res.json();
      if (res.ok) {
        fetchUsers();
        fetchStats();
        setDeleteTarget(null);
      } else alert(data.error || "Failed to delete user");
    } catch (e) {
      console.error(e);
      alert("Error deleting user");
    } finally {
      setDeleting(false);
    }
  };

  const fetchVerifications = async () => {
    setLoadingVerifications(true);
    try {
      const res = await fetch("/api/admin/verifications");
      const data = await res.json();
      if (res.ok) {
        setVerifications(data.verifications || []);
        setVerificationStats(data.stats);
      }
    } catch (e) { console.error(e); }
    finally { setLoadingVerifications(false); }
  };

  const fetchSystemSettings = async () => {
    setLoadingSettings(true);
    try {
      const res = await fetch("/api/admin/system/settings");
      const data = await res.json();
      if (res.ok) {
        setSystemSettings(data.settings);
        setSettingsFormData({
          maxFileSize: data.settings.maxFileSize ? data.settings.maxFileSize / (1024 * 1024) : 25,
          otpExpiry: data.settings.otpExpiry || 10,
          sessionExpiry: data.settings.sessionExpiry || 7,
          autoApproveVerifications: data.settings.autoApproveVerifications || false,
          requireAdminApproval: data.settings.requireAdminApproval || false,
        });
      }
    } catch (e) { console.error(e); }
    finally { setLoadingSettings(false); }
  };

  const fetchSystemLogs = async () => {
    try {
      const res = await fetch("/api/admin/system/logs");
      const data = await res.json();
      if (res.ok) setSystemLogs(data.logs || []);
    } catch (e) { console.error(e); }
  };

  const handleVerificationStatusChange = async (verificationId, status, notes = "") => {
    try {
      const res = await fetch("/api/admin/verifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verificationId, status, notes }),
      });
      if (res.ok) {
        fetchVerifications();
        fetchStats();
      } else alert("Failed to update verification status");
    } catch (e) {
      console.error(e);
      alert("Error updating verification status");
    }
  };

  const handleSettingsUpdate = async () => {
    try {
      const updates = {
        maxFileSize: settingsFormData.maxFileSize * 1024 * 1024,
        otpExpiry: settingsFormData.otpExpiry,
        sessionExpiry: settingsFormData.sessionExpiry,
        autoApproveVerifications: settingsFormData.autoApproveVerifications,
        requireAdminApproval: settingsFormData.requireAdminApproval,
      };
      const res = await fetch("/api/admin/system/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        fetchSystemSettings();
        alert("Settings updated successfully.");
      } else alert("Failed to update settings");
    } catch (e) {
      console.error(e);
      alert("Error updating settings");
    }
  };

  useEffect(() => {
    if (activeTab === "analytics" || activeTab === "moderation") fetchVerifications();
    if (activeTab === "settings") {
      fetchSystemSettings();
      fetchSystemLogs();
    }
  }, [activeTab]);

  const navigate = (id) => {
    setActiveTab(id);
    setSidebarOpen(false);
  };

  const SidebarLinks = ({ mini = false }) => {
    const groups = [...new Set(NAV.map((n) => n.group))];
    return (
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-3" aria-label="Admin">
        {groups.map((group) => (
          <div key={group} className="space-y-0.5">
            {!mini && (
              <p className="px-3 pt-2 pb-1 text-[10px] font-semibold tracking-wider uppercase text-subtle-fg">
                {group}
              </p>
            )}
            {NAV.filter((n) => n.group === group).map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id ?? "overview"}
                  type="button"
                  onClick={() => navigate(id)}
                  title={mini ? label : undefined}
                  className={`flex items-center gap-3 w-full rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    mini ? "justify-center" : ""
                  } ${
                    active
                      ? "bg-surface-2 text-base-fg"
                      : "text-muted-fg hover:bg-surface-2 hover:text-base-fg"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!mini && <span>{label}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
    );
  };

  const SidebarHeader = ({ mini = false }) => (
    <div
      className={`border-b border-default ${
        mini ? "px-2 py-3" : "px-4 py-4"
      } flex items-center ${mini ? "justify-center" : "justify-between"} gap-3`}
    >
      <div className={`flex items-center gap-3 ${mini ? "" : "min-w-0"}`}>
        <span
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-base-fg shrink-0"
          style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
        >
          <ShieldCheck className="h-4 w-4" />
        </span>
        {!mini && (
          <div className="min-w-0">
            <p className="text-sm font-medium text-base-fg truncate">Admin</p>
            <p className="text-xs text-subtle-fg truncate">{user?.username || "Operator"}</p>
          </div>
        )}
      </div>

      {!mini ? (
        <button
          onClick={() => setCollapsed(true)}
          className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg hover:bg-surface-2"
          aria-label="Collapse sidebar"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      ) : (
        <button
          onClick={() => setCollapsed(false)}
          className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg hover:bg-surface-2"
          aria-label="Expand sidebar"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-var(--nav-h))]">
      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0"
            style={{ background: "var(--overlay)" }}
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-72 border-r border-default bg-surface flex flex-col">
            <SidebarHeader />
            <SidebarLinks />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col flex-shrink-0 border-r border-default bg-surface sticky top-[var(--nav-h)] h-[calc(100vh-var(--nav-h))] overflow-hidden transition-all ${
          collapsed ? "w-[64px]" : "w-[240px]"
        }`}
      >
        <SidebarHeader mini={collapsed} />
        <SidebarLinks mini={collapsed} />
      </aside>

      {/* Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile bar */}
        <div className="lg:hidden sticky top-[var(--nav-h)] z-20 border-b border-default bg-app/90 backdrop-blur px-4 py-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg"
            aria-label="Open admin sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-sm font-medium text-base-fg">
            {NAV.find((n) => n.id === activeTab)?.label || "Overview"}
          </span>
        </div>

        <div className="px-6 lg:px-10 py-10 space-y-8">
          {/* Header */}
          <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <p className="eyebrow">Admin</p>
              <h1
                className="mt-3 font-serif text-4xl sm:text-5xl tracking-tight leading-tight"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {NAV.find((n) => n.id === activeTab)?.label || "Overview"}
              </h1>
              <p className="mt-3 text-muted-fg">
                Welcome,{" "}
                <span className="text-base-fg">{user?.username || "operator"}</span>.
              </p>
            </div>
            <span className="badge">
              <span className="badge-dot" style={{ background: "var(--success)" }} />
              Live
            </span>
          </header>

          {/* Always-visible stats */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-default border border-default rounded-xl overflow-hidden">
            {[
              { label: "Total users",  value: loadingStats ? "—" : stats?.users?.total           ?? 0 },
              { label: "Active users", value: loadingStats ? "—" : stats?.users?.active          ?? 0 },
              { label: "New (7d)",     value: loadingStats ? "—" : stats?.users?.new             ?? 0 },
              { label: "Pending verifs", value: loadingStats ? "—" : stats?.verifications?.pending ?? 0 },
            ].map(({ label, value }) => (
              <div key={label} className="bg-surface p-5 sm:p-6">
                <p className="text-xs uppercase tracking-wider font-medium text-subtle-fg">
                  {label}
                </p>
                <p
                  className="font-serif text-4xl sm:text-5xl tabular-nums leading-none mt-3"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {value}
                </p>
              </div>
            ))}
          </section>

          {/* Overview shortcut grid */}
          {activeTab === null && (
            <section>
              <h2 className="text-xl font-semibold tracking-tight text-base-fg mb-4">
                Quick access
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-default border border-default rounded-xl overflow-hidden">
                {NAV.filter((n) => n.id !== null).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => navigate(id)}
                    className="bg-surface p-5 sm:p-6 text-left hover:bg-surface-2 transition-colors flex items-start gap-4"
                  >
                    <span
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-default text-base-fg"
                      style={{ background: "var(--surface-2)" }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-base-fg">{label}</h3>
                      <p className="text-sm text-muted-fg mt-1">
                        Open the {label.toLowerCase()} view.
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Users tab */}
          {activeTab === "overview" && (
            <section className="card">
              <div className="flex items-center justify-between p-5 border-b border-default">
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-base-fg">
                    Users
                  </h2>
                  <p className="text-xs text-muted-fg mt-1">
                    Manage roles and remove accounts.
                  </p>
                </div>
                <button onClick={fetchUsers} className="btn btn-secondary btn-sm">
                  Refresh
                </button>
              </div>

              {users.length === 0 ? (
                <p className="p-8 text-center text-sm text-muted-fg">No users yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead>
                      <tr className="border-b border-default text-left text-xs text-subtle-fg uppercase tracking-wider">
                        <th className="px-5 py-3 font-medium">Username</th>
                        <th className="px-5 py-3 font-medium">Email</th>
                        <th className="px-5 py-3 font-medium">Role</th>
                        <th className="px-5 py-3 font-medium hidden md:table-cell">Created</th>
                        <th className="px-5 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-default">
                      {users.map((u) => (
                        <tr key={u._id || u.email} className="hover:bg-surface-2">
                          <td className="px-5 py-3 font-medium text-base-fg">
                            {u.username || "—"}
                          </td>
                          <td className="px-5 py-3 text-muted-fg truncate max-w-[200px]">
                            {u.email}
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`badge ${
                                u.role === "admin" ? "badge-accent" : ""
                              }`}
                            >
                              {u.role || "user"}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-muted-fg text-xs hidden md:table-cell tabular-nums">
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <select
                                value={u.role || "user"}
                                onChange={(e) => handleRoleChange(u.email, e.target.value)}
                                className="field"
                                style={{ height: "2rem", padding: "0 0.5rem" }}
                              >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                              </select>
                              {u.email !== user?.email && (
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(u.email)}
                                  aria-label="Delete user"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg"
                                  style={{
                                    color: "var(--danger)",
                                    background: "var(--danger-soft)",
                                    borderColor: "transparent",
                                  }}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === "analytics" && (
            <AnalyticsTab
              fetchVerifications={fetchVerifications}
              loadingVerifications={loadingVerifications}
              verificationStats={verificationStats}
              verifications={verifications}
            />
          )}

          {activeTab === "moderation" && (
            <ModerationTab
              fetchVerifications={fetchVerifications}
              loadingVerifications={loadingVerifications}
              verifications={verifications}
              handleVerificationStatusChange={handleVerificationStatusChange}
            />
          )}

          {activeTab === "settings" && (
            <SettingsTab
              loadingSettings={loadingSettings}
              systemSettings={systemSettings}
              settingsFormData={settingsFormData}
              setSettingsFormData={setSettingsFormData}
              handleSettingsUpdate={handleSettingsUpdate}
              fetchSystemLogs={fetchSystemLogs}
              systemLogs={systemLogs}
            />
          )}

          {activeTab === "subscriptions" && <SubscriptionsTab />}
          {activeTab === "feedback" && <FeedbackTab />}
        </div>
      </div>

      {/* Delete user modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="absolute inset-0"
            style={{ background: "var(--overlay)" }}
            onClick={() => !deleting && setDeleteTarget(null)}
          />
          <div className="relative card card-padded max-w-sm w-full">
            <div
              className="inline-flex h-10 w-10 items-center justify-center rounded-md"
              style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3
              className="mt-4 font-serif text-2xl leading-tight tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Delete user?
            </h3>
            <p className="mt-2 text-sm text-muted-fg">
              This will permanently remove{" "}
              <span className="text-base-fg break-all">{deleteTarget}</span> and
              their data. This cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => !deleting && setDeleteTarget(null)}
                className="btn btn-secondary flex-1 justify-center"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={deleting}
                className="btn btn-danger flex-1 justify-center"
              >
                {deleting ? "Deleting…" : "Delete user"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
