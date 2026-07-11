import { useEffect, useState } from "react";
import { expenseApi, habitApi, taskApi } from "../api/modules.js";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [tasksRes, habitsRes, summaryRes] = await Promise.all([
          taskApi.list(),
          habitApi.list(),
          expenseApi.summary(),
        ]);
        const tasks = tasksRes.data.tasks;
        const habits = habitsRes.data.habits;
        const summary = summaryRes.data;

        setStats({
          openTasks: tasks.filter((t) => t.status !== "done").length,
          doneTasks: tasks.filter((t) => t.status === "done").length,
          habitCount: habits.length,
          avgStreak: habits.length
            ? Math.round(habits.reduce((a, h) => a + h.streak, 0) / habits.length)
            : 0,
          balance: summary.balance,
        });
      } catch (err) {
        setError(err.response?.data?.message || "Dashboard data could not be loaded.");
      }
    }
    load();
  }, []);

  const cards = stats
    ? [
        { label: "Open tasks", value: stats.openTasks, accent: "amber" },
        { label: "Completed", value: stats.doneTasks, accent: "teal" },
        { label: "Habits tracked", value: stats.habitCount, accent: "amber" },
        { label: "Avg. streak", value: `${stats.avgStreak}d`, accent: "teal" },
        { label: "This month", value: `Rs. ${stats.balance.toFixed(0)}`, accent: "amber" },
      ]
    : [];

  return (
    <div className="p-6">
      <h1 className="font-display text-xl font-semibold mb-1">Welcome back</h1>
      <p className="text-muted text-sm mb-6">Here's where everything stands today.</p>

      {error && <div className="mb-6 border border-line bg-panel2 rounded-lg px-4 py-3 text-sm">{error}</div>}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="card relative overflow-hidden">
            <div
              className={`absolute left-0 top-0 bottom-0 w-[3px] ${
                c.accent === "amber" ? "bg-amber" : "bg-teal"
              }`}
            />
            <div className="font-display text-2xl font-bold">{c.value}</div>
            <div className="text-xs text-muted font-mono uppercase mt-1">{c.label}</div>
          </div>
        ))}
        {!stats && !error && <p className="text-muted text-sm col-span-full">Loading your overview...</p>}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-display font-semibold text-sm mb-2">Quick links</h2>
          <p className="text-xs text-muted">
            Use the sidebar to jump into Tasks, Notes, Habits, Expenses, Vault, Journal, or Admin.
          </p>
        </div>
        <div className="card">
          <h2 className="font-display font-semibold text-sm mb-2">Platform status</h2>
          <p className="text-xs text-muted">
            Admin analytics, user management, logs, reports, and settings are wired into this build.
          </p>
        </div>
      </div>
    </div>
  );
}
