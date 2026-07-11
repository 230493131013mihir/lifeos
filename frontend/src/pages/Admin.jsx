import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../api/modules.js";

const tabs = ["Overview", "Users", "Logs", "Reports", "Settings"];

function StatCard({ label, value, tone = "amber" }) {
  return (
    <div className="card min-h-[112px] flex flex-col justify-between">
      <div className="text-xs text-muted font-mono uppercase">{label}</div>
      <div className={`font-display text-3xl font-bold ${tone === "teal" ? "text-teal" : "text-amber"}`}>
        {value}
      </div>
    </div>
  );
}

export default function Admin() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [reports, setReports] = useState(null);
  const [settings, setSettings] = useState([]);
  const [message, setMessage] = useState("");

  async function loadAdminData() {
    const [analyticsRes, usersRes, logsRes, reportsRes, settingsRes] = await Promise.all([
      adminApi.analytics(),
      adminApi.users({ limit: 12 }),
      adminApi.logs({ limit: 12 }),
      adminApi.reports(),
      adminApi.settings(),
    ]);

    setAnalytics(analyticsRes.data);
    setUsers(usersRes.data.users);
    setLogs(logsRes.data.logs);
    setReports(reportsRes.data);
    setSettings(settingsRes.data.settings);
  }

  useEffect(() => {
    loadAdminData().catch((err) => {
      setMessage(err.response?.data?.message || "Admin data could not be loaded.");
    });
  }, []);

  const moduleRows = useMemo(() => {
    if (!analytics?.modules) return [];
    return Object.entries(analytics.modules).map(([name, count]) => ({ name, count }));
  }, [analytics]);

  async function toggleRole(user) {
    const nextRole = user.role === "admin" ? "user" : "admin";
    const { data } = await adminApi.updateUser(user.id, { role: nextRole });
    setUsers((current) => current.map((item) => (item.id === user.id ? data.user : item)));
  }

  async function toggleVerified(user) {
    const { data } = await adminApi.updateUser(user.id, { isVerified: !user.isVerified });
    setUsers((current) => current.map((item) => (item.id === user.id ? data.user : item)));
  }

  async function saveSettings() {
    const { data } = await adminApi.updateSettings(settings);
    setSettings(data.settings);
    setMessage("Settings saved.");
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase text-teal mb-2">Admin Panel</p>
          <h1 className="font-display text-2xl font-semibold">Control center</h1>
          <p className="text-sm text-muted mt-1">
            Manage users, platform health, reports, audit logs, and operating settings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-2 rounded-lg text-sm border transition ${
                activeTab === tab
                  ? "border-teal bg-teal/10 text-white"
                  : "border-line bg-panel2 text-muted hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {message && <div className="border border-line bg-panel2 rounded-lg px-4 py-3 text-sm">{message}</div>}

      {activeTab === "Overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
            <StatCard label="Users" value={analytics?.users ?? "..."} />
            <StatCard label="Verified" value={analytics?.verifiedUsers ?? "..."} tone="teal" />
            <StatCard label="New 30d" value={analytics?.recentUsers ?? "..."} />
            <StatCard label="Audit events" value={analytics?.recentLogs ?? "..."} tone="teal" />
            <StatCard label="Balance" value={`Rs. ${(analytics?.money?.balance ?? 0).toFixed(0)}`} />
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {moduleRows.map((row) => (
              <div className="card" key={row.name}>
                <div className="text-xs text-muted font-mono uppercase">{row.name}</div>
                <div className="font-display text-2xl font-semibold mt-2">{row.count}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "Users" && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr>
                <th className="py-3">User</th>
                <th>Role</th>
                <th>Verified</th>
                <th>Joined</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-line">
                  <td className="py-3">
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-muted">{user.email}</div>
                  </td>
                  <td>{user.role}</td>
                  <td>{user.isVerified ? "Yes" : "No"}</td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="text-right space-x-2 whitespace-nowrap">
                    <button className="btn-ghost !px-3 !py-1.5" onClick={() => toggleRole(user)}>
                      Role
                    </button>
                    <button className="btn-ghost !px-3 !py-1.5" onClick={() => toggleVerified(user)}>
                      Verify
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "Logs" && (
        <div className="grid gap-3">
          {logs.map((log) => (
            <div key={log._id} className="card grid md:grid-cols-[90px_1fr_90px_90px] gap-3 items-center">
              <span className="font-mono text-xs text-muted">{log.method}</span>
              <span className="text-sm break-all">{log.path}</span>
              <span className={log.statusCode >= 400 ? "text-amber" : "text-teal"}>{log.statusCode}</span>
              <span className="text-xs text-muted">{log.durationMs} ms</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === "Reports" && (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="card">
            <h2 className="font-display font-semibold mb-4">Module usage</h2>
            <div className="space-y-3">
              {(reports?.moduleUsage || []).map((row) => (
                <div key={row._id} className="flex justify-between border-b border-line pb-2">
                  <span className="capitalize">{row._id}</span>
                  <span className="text-muted">{row.requests} requests</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h2 className="font-display font-semibold mb-4">User roles</h2>
            <div className="space-y-3">
              {(reports?.userRoles || []).map((row) => (
                <div key={row._id} className="flex justify-between border-b border-line pb-2">
                  <span className="capitalize">{row._id}</span>
                  <span className="text-muted">{row.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "Settings" && (
        <div className="card space-y-4">
          {settings.map((setting, index) => (
            <label key={setting.key} className="grid md:grid-cols-[220px_1fr] gap-3 items-center">
              <span>
                <span className="block text-sm font-medium">{setting.key}</span>
                <span className="block text-xs text-muted">{setting.description}</span>
              </span>
              <input
                className="input"
                value={String(setting.value)}
                onChange={(event) => {
                  const value = event.target.value;
                  setSettings((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, value: value === "true" ? true : value === "false" ? false : value }
                        : item
                    )
                  );
                }}
              />
            </label>
          ))}
          <button className="btn-primary" onClick={saveSettings}>
            Save settings
          </button>
        </div>
      )}
    </div>
  );
}
