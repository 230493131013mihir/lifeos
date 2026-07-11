import { useEffect, useState } from "react";
import { taskApi } from "../api/modules.js";

const STATUSES = ["todo", "in-progress", "done"];
const LABELS = { todo: "To do", "in-progress": "In progress", done: "Done" };

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [loading, setLoading] = useState(true);

  async function load() {
    const { data } = await taskApi.list();
    setTasks(data.tasks);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    await taskApi.create({ title, priority });
    setTitle("");
    load();
  }

  async function setStatus(id, status) {
    await taskApi.update(id, { status });
    load();
  }

  async function remove(id) {
    await taskApi.remove(id);
    load();
  }

  return (
    <div className="p-6">
      <h1 className="font-display text-xl font-semibold mb-4">Tasks</h1>

      <form onSubmit={addTask} className="flex gap-2 mb-6 max-w-xl">
        <input
          className="input"
          placeholder="Add a task…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select className="input !w-32" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button className="btn-primary whitespace-nowrap">Add</button>
      </form>

      {loading ? (
        <p className="text-muted text-sm">Loading tasks…</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {STATUSES.map((status) => (
            <div key={status} className="card">
              <h2 className="font-display font-semibold text-sm mb-3 flex justify-between">
                {LABELS[status]}
                <span className="text-muted font-mono text-xs">
                  {tasks.filter((t) => t.status === status).length}
                </span>
              </h2>
              <div className="flex flex-col gap-2">
                {tasks
                  .filter((t) => t.status === status)
                  .map((t) => (
                    <div key={t._id} className="bg-panel2 border border-line rounded-lg p-3 text-sm">
                      <div className="flex justify-between items-start gap-2">
                        <span>{t.title}</span>
                        <button onClick={() => remove(t._id)} className="text-muted hover:text-red-400 text-xs">✕</button>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full ${
                            t.priority === "high"
                              ? "bg-red-400/10 text-red-400"
                              : t.priority === "medium"
                              ? "bg-amber/10 text-amber"
                              : "bg-teal/10 text-teal"
                          }`}
                        >
                          {t.priority}
                        </span>
                        <select
                          className="bg-transparent text-xs text-muted outline-none"
                          value={t.status}
                          onChange={(e) => setStatus(t._id, e.target.value)}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-panel">{LABELS[s]}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                {tasks.filter((t) => t.status === status).length === 0 && (
                  <p className="text-muted text-xs font-mono text-center py-4">Empty</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
