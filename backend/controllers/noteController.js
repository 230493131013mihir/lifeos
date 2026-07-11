import Note from "../models/Note.js";

export async function getNotes(req, res, next) {
  try {
    const { folder, tag, search } = req.query;
    const filter = { user: req.user._id };
    if (folder) filter.folder = folder;
    if (tag) filter.tags = tag;
    if (search) filter.$text = { $search: search };

    const notes = await Note.find(filter).sort({ pinned: -1, updatedAt: -1 });
    res.json({ notes });
  } catch (err) {
    next(err);
  }
}

export async function createNote(req, res, next) {
  try {
    const note = await Note.create({ ...req.body, user: req.user._id });
    res.status(201).json({ note });
  } catch (err) {
    next(err);
  }
}

export async function updateNote(req, res, next) {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ note });
  } catch (err) {
    next(err);
  }
}

export async function deleteNote(req, res, next) {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note deleted" });
  } catch (err) {
    next(err);
  }
}
