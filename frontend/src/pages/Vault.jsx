import { useEffect, useState } from "react";
import { vaultApi } from "../api/modules.js";

export default function Vault() {
  const [entries, setEntries] = useState([]);
  const [revealed, setRevealed] = useState({});
  const [form, setForm] = useState({ title: "", username: "", password: "", url: "" });

  async function load() {
    const { data } = await vaultApi.list();
    setEntries(data.entries);
  }
  useEffect(() => { load(); }, []);

  async function addEntry(e) {
    e.preventDefault();
    if (!form.title || !form.password) return;
    await vaultApi.create(form);
    setForm({ title: "", username: "", password: "", url: "" });
    load();
  }

  async function reveal(id) {
    if (revealed[id]) {
      setRevealed((r) => ({ ...r, [id]: null }));
      return;
    }
    const { data } = await vaultApi.reveal(id);
    setRevealed((r) => ({ ...r, [id]: data.password }));
  }

  async function generate() {
    const { data } = await vaultApi.generate(16);
    setForm((f) => ({ ...f, password: data.password }));
  }

  async function copy(text) {
    await navigator.clipboard.writeText(text);
  }

  async function remove(id) {
    await vaultApi.remove(id);
    load();
  }

  return (
    <div className="p-6">
      <h1 className="font-display text-xl font-semibold mb-1">Password vault</h1>
      <p className="text-xs text-muted font-mono mb-4">AES-256-GCM encrypted at rest — nothing stored in plaintext</p>

      <form onSubmit={addEntry} className="card mb-6 max-w-lg flex flex-col gap-2">
        <input className="input" placeholder="Title (e.g. GitHub)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input className="input" placeholder="Username / email" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        <div className="flex gap-2">
          <input className="input" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button type="button" onClick={generate} className="btn-ghost whitespace-nowrap">Generate</button>
        </div>
        <input className="input" placeholder="URL (optional)" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
        <button className="btn-primary self-start">Save to vault</button>
      </form>

      <div className="flex flex-col gap-2">
        {entries.map((e) => (
          <div key={e.id} className="card flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm">{e.title}</div>
              <div className="text-xs text-muted">{e.username}</div>
              {revealed[e.id] && (
                <div className="font-mono text-xs text-teal mt-1">{revealed[e.id]}</div>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={() => reveal(e.id)} className="btn-ghost !py-1.5 !px-3 text-xs">
                {revealed[e.id] ? "Hide" : "Reveal"}
              </button>
              {revealed[e.id] && (
                <button onClick={() => copy(revealed[e.id])} className="btn-ghost !py-1.5 !px-3 text-xs">Copy</button>
              )}
              <button onClick={() => remove(e.id)} className="text-muted hover:text-red-400 text-xs px-1">✕</button>
            </div>
          </div>
        ))}
        {entries.length === 0 && <p className="text-muted text-sm">Vault is empty.</p>}
      </div>
    </div>
  );
}
