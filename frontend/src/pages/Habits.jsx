import { useEffect, useState } from "react";
import { habitApi } from "../api/modules.js";

function last7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export default function Habits() {
  const [habits, setHabits] = useState([]);
  const [name, setName] = useState("");
  const days = last7Days();
  const dayLabels = days.map((d) => new Date(d).toLocaleDateString([], { weekday: "narrow" }));

  async function load() {
    const { data } = await habitApi.list();
    setHabits(data.habits);
  }
  useEffect(() => { load(); }, []);

  async function addHabit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await habitApi.create({ name });
    setName("");
    load();
  }

  async function toggle(id, date) {
    await habitApi.toggle(id, date);
    load();
  }

  async function remove(id) {
    await habitApi.remove(id);
    load();
  }

  return (
    <div className="p-6">
      <h1 className="font-display text-xl font-semibold mb-4">Habit tracker</h1>

      <form onSubmit={addHabit} className="flex gap-2 mb-6 max-w-md">
        <input className="input" placeholder="New habit…" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-primary whitespace-nowrap">Add habit</button>
      </form>

      <div className="card overflow-x-auto">
        <div className="grid grid-cols-[1fr_repeat(7,32px)_50px] gap-2 items-center mb-2 text-xs text-muted font-mono">
          <span>Habit</span>
          {dayLabels.map((l, i) => <span key={i} className="text-center">{l}</span>)}
          <span className="text-right">Streak</span>
        </div>
        {habits.map((h) => (
          <div key={h._id} className="grid grid-cols-[1fr_repeat(7,32px)_50px] gap-2 items-center py-2 border-t border-line">
            <div className="flex items-center gap-2 text-sm">
              {h.name}
              <button onClick={() => remove(h._id)} className="text-muted hover:text-red-400 text-xs">✕</button>
            </div>
            {days.map((d) => (
              <button
                key={d}
                onClick={() => toggle(h._id, d)}
                className={`w-5 h-5 rounded mx-auto border ${
                  h.completedDates.includes(d) ? "bg-amber border-amber" : "bg-panel2 border-line"
                }`}
              />
            ))}
            <span className="text-teal font-mono text-xs text-right">{h.streak}d</span>
          </div>
        ))}
        {habits.length === 0 && <p className="text-muted text-sm py-6 text-center">No habits yet — add one above.</p>}
      </div>
    </div>
  );
}
