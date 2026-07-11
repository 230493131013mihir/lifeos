import { useEffect, useState } from "react";
import { journalApi } from "../api/modules.js";

const MOODS = [
  { key: "great", label: "😄" },
  { key: "good", label: "🙂" },
  { key: "okay", label: "😐" },
  { key: "low", label: "😕" },
  { key: "rough", label: "😞" },
];

const today = new Date().toISOString().slice(0, 10);

export default function Journal() {
  const [entries, setEntries] = useState([]);
  const [mood, setMood] = useState("okay");
  const [content, setContent] = useState("");

  async function load() {
    const { data } = await journalApi.list();
    setEntries(data.entries);
    const todayEntry = data.entries.find((e) => e.date === today);
    if (todayEntry) {
      setMood(todayEntry.mood);
      setContent(todayEntry.content);
    }
  }
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    await journalApi.upsert(today, { mood, content });
    load();
  }

  return (
    <div className="p-6">
      <h1 className="font-display text-xl font-semibold mb-4">Daily journal</h1>

      <form onSubmit={save} className="card mb-6 max-w-xl">
        <div className="flex gap-2 mb-3">
          {MOODS.map((m) => (
            <button
              type="button"
              key={m.key}
              onClick={() => setMood(m.key)}
              className={`text-xl w-10 h-10 rounded-lg border ${
                mood === m.key ? "border-amber bg-amber/10" : "border-line bg-panel2"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <textarea
          className="input min-h-[120px]"
          placeholder="How was today?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button className="btn-primary mt-3">Save today's entry</button>
      </form>

      <div className="flex flex-col gap-2">
        {entries
          .filter((e) => e.date !== today)
          .map((e) => (
            <div key={e._id} className="card">
              <div className="flex justify-between text-xs text-muted font-mono mb-1">
                <span>{e.date}</span>
                <span>{MOODS.find((m) => m.key === e.mood)?.label}</span>
              </div>
              <p className="text-sm">{e.content}</p>
            </div>
          ))}
      </div>
    </div>
  );
}
