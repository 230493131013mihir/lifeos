import Habit from "../models/Habit.js";

export async function getHabits(req, res, next) {
  try {
    const habits = await Habit.find({ user: req.user._id, archived: false }).sort({ createdAt: -1 });
    const withStreaks = habits.map((h) => ({
      ...h.toObject(),
      streak: h.currentStreak(),
    }));
    res.json({ habits: withStreaks });
  } catch (err) {
    next(err);
  }
}

export async function createHabit(req, res, next) {
  try {
    const habit = await Habit.create({ ...req.body, user: req.user._id });
    res.status(201).json({ habit });
  } catch (err) {
    next(err);
  }
}

// @route PATCH /api/habits/:id/toggle  body: { date: "YYYY-MM-DD" }
export async function toggleHabitDay(req, res, next) {
  try {
    const { date } = req.body;
    if (!date) return res.status(400).json({ message: "date (YYYY-MM-DD) is required" });

    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) return res.status(404).json({ message: "Habit not found" });

    if (habit.completedDates.includes(date)) {
      habit.completedDates = habit.completedDates.filter((d) => d !== date);
    } else {
      habit.completedDates.push(date);
    }
    await habit.save();

    res.json({ habit: { ...habit.toObject(), streak: habit.currentStreak() } });
  } catch (err) {
    next(err);
  }
}

export async function updateHabit(req, res, next) {
  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!habit) return res.status(404).json({ message: "Habit not found" });
    res.json({ habit });
  } catch (err) {
    next(err);
  }
}

export async function deleteHabit(req, res, next) {
  try {
    const habit = await Habit.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!habit) return res.status(404).json({ message: "Habit not found" });
    res.json({ message: "Habit deleted" });
  } catch (err) {
    next(err);
  }
}
