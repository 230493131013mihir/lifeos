import Journal from "../models/Journal.js";

export async function getJournalEntries(req, res, next) {
  try {
    const { from, to } = req.query;
    const filter = { user: req.user._id };
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = from;
      if (to) filter.date.$lte = to;
    }
    const entries = await Journal.find(filter).sort({ date: -1 });
    res.json({ entries });
  } catch (err) {
    next(err);
  }
}

// @route PUT /api/journal/:date  (date = YYYY-MM-DD) - upsert today's entry
export async function upsertJournalEntry(req, res, next) {
  try {
    const { date } = req.params;
    const { mood, content, gratitude } = req.body;

    const entry = await Journal.findOneAndUpdate(
      { user: req.user._id, date },
      { mood, content, gratitude },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.json({ entry });
  } catch (err) {
    next(err);
  }
}

export async function deleteJournalEntry(req, res, next) {
  try {
    const entry = await Journal.findOneAndDelete({ user: req.user._id, date: req.params.date });
    if (!entry) return res.status(404).json({ message: "Entry not found" });
    res.json({ message: "Entry deleted" });
  } catch (err) {
    next(err);
  }
}
