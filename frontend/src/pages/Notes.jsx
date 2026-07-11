import { useEffect, useState } from "react";
import { noteApi } from "../api/modules.js";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [search, setSearch] = useState("");

  async function load(params) {
    const { data } = await noteApi.list(params);
    setNotes(data.notes);
  }
  useEffect(() => { load(); }, []);

  async function addNote(e) {
    e.preventDefault();
    if (!content.trim()) return;
    await noteApi.create({ title: title || "Untitled", content });
    setTitle("");
    setContent("");
    load();
  }

  async function remove(id) {
    await noteApi.remove(id);
    load();
  }

  async function togglePin(note) {
    await noteApi.update(note._id, { pinned: !note.pinned });
    load();
  }

  function onSearch(e) {
    e.preventDefault();
    load(search ? { search } : undefined);
  }

  return (
    <div className="p-6">
      <h1 className="font-display text-xl font-semibold mb-4">Notes</h1>

      <form onSubmit={addNote} className="card mb-4 max-w-2xl flex flex-col gap-2">
        <input className="input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea
          className="input min-h-[80px]"
          placeholder="Write in markdown…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button className="btn-primary self-start">Save note</button>
      </form>

      <form onSubmit={onSearch} className="flex gap-2 mb-4 max-w-md">
        <input
          className="input"
          placeholder="Search notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn-ghost">Search</button>
      </form>

      <div className="grid md:grid-cols-3 gap-4">
        {notes.map((n) => (
          <div key={n._id} className="card relative">
            <button
              onClick={() => togglePin(n)}
              className={`absolute top-4 right-10 text-xs ${n.pinned ? "text-amber" : "text-muted"}`}
              title="Pin"
            >
              ★
            </button>
            <button onClick={() => remove(n._id)} className="absolute top-4 right-4 text-muted hover:text-red-400 text-xs">✕</button>
            <h3 className="font-semibold text-sm mb-2 pr-10">{n.title}</h3>
            <p className="text-xs text-muted whitespace-pre-wrap line-clamp-6">{n.content}</p>
          </div>
        ))}
        {notes.length === 0 && <p className="text-muted text-sm col-span-full">No notes yet.</p>}
      </div>
    </div>
  );
}
