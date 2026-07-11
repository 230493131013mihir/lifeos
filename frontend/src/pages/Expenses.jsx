import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { expenseApi } from "../api/modules.js";

const COLORS = ["#F0A868", "#3ABAB4", "#8A93A3", "#E2645C", "#7C9CF0", "#C084FC"];

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [form, setForm] = useState({ type: "expense", amount: "", category: "", note: "" });

  async function load() {
    const [listRes, summaryRes] = await Promise.all([expenseApi.list(), expenseApi.summary()]);
    setExpenses(listRes.data.expenses);
    setSummary(summaryRes.data);
  }
  useEffect(() => { load(); }, []);

  async function addExpense(e) {
    e.preventDefault();
    if (!form.amount || !form.category) return;
    await expenseApi.create({ ...form, amount: Number(form.amount), date: new Date() });
    setForm({ type: "expense", amount: "", category: "", note: "" });
    load();
  }

  async function remove(id) {
    await expenseApi.remove(id);
    load();
  }

  return (
    <div className="p-6">
      <h1 className="font-display text-xl font-semibold mb-4">Expense tracker</h1>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div className="card">
          <div className="text-xs text-muted font-mono uppercase">Income</div>
          <div className="font-display text-2xl font-bold text-teal">
            ₹{summary?.totalIncome?.toFixed(0) ?? 0}
          </div>
        </div>
        <div className="card">
          <div className="text-xs text-muted font-mono uppercase">Expenses</div>
          <div className="font-display text-2xl font-bold text-amber">
            ₹{summary?.totalExpense?.toFixed(0) ?? 0}
          </div>
        </div>
        <div className="card">
          <div className="text-xs text-muted font-mono uppercase">Balance</div>
          <div className="font-display text-2xl font-bold">₹{summary?.balance?.toFixed(0) ?? 0}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-display font-semibold text-sm mb-3">Add entry</h2>
          <form onSubmit={addExpense} className="flex flex-col gap-2">
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <input
              className="input"
              placeholder="Amount"
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
            <input
              className="input"
              placeholder="Category (e.g. Food, Rent)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <input
              className="input"
              placeholder="Note (optional)"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
            <div className="flex gap-2">
              <button className="btn-primary">Add</button>
              <a href={expenseApi.exportCsvUrl} className="btn-ghost">Export CSV</a>
            </div>
          </form>
        </div>

        <div className="card">
          <h2 className="font-display font-semibold text-sm mb-3">Spending by category</h2>
          {summary?.byCategory?.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={summary.byCategory}
                  dataKey="amount"
                  nameKey="category"
                  outerRadius={80}
                  label={(d) => d.category}
                >
                  {summary.byCategory.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#151B23", border: "1px solid rgba(255,255,255,0.1)" }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted text-xs">No expense data yet this month.</p>
          )}
        </div>
      </div>

      <div className="card mt-4">
        <h2 className="font-display font-semibold text-sm mb-3">Recent entries</h2>
        <div className="flex flex-col gap-2 max-h-72 overflow-auto">
          {expenses.map((e) => (
            <div key={e._id} className="flex justify-between items-center bg-panel2 border border-line rounded-lg px-3 py-2 text-sm">
              <div>
                <span className={e.type === "income" ? "text-teal" : "text-amber"}>
                  {e.type === "income" ? "+" : "−"}₹{e.amount}
                </span>{" "}
                <span className="text-muted text-xs">{e.category}</span>
              </div>
              <button onClick={() => remove(e._id)} className="text-muted hover:text-red-400 text-xs">✕</button>
            </div>
          ))}
          {expenses.length === 0 && <p className="text-muted text-xs text-center py-4">No entries yet.</p>}
        </div>
      </div>
    </div>
  );
}
