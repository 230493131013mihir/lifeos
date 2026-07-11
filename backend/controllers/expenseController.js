import Expense from "../models/Expense.js";

export async function getExpenses(req, res, next) {
  try {
    const { type, from, to, category } = req.query;
    const filter = { user: req.user._id };
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json({ expenses });
  } catch (err) {
    next(err);
  }
}

// @route GET /api/expenses/summary?month=2026-07
export async function getSummary(req, res, next) {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const start = new Date(`${month}-01T00:00:00.000Z`);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    const entries = await Expense.find({
      user: req.user._id,
      date: { $gte: start, $lt: end },
    });

    const totalIncome = entries.filter((e) => e.type === "income").reduce((a, e) => a + e.amount, 0);
    const totalExpense = entries.filter((e) => e.type === "expense").reduce((a, e) => a + e.amount, 0);

    const byCategory = {};
    entries
      .filter((e) => e.type === "expense")
      .forEach((e) => {
        byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
      });

    res.json({
      month,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      byCategory: Object.entries(byCategory).map(([category, amount]) => ({ category, amount })),
    });
  } catch (err) {
    next(err);
  }
}

// @route GET /api/expenses/export.csv
export async function exportCsv(req, res, next) {
  try {
    const expenses = await Expense.find({ user: req.user._id }).sort({ date: -1 });
    const header = "Date,Type,Category,Amount,Note\n";
    const rows = expenses
      .map((e) =>
        [
          e.date.toISOString().slice(0, 10),
          e.type,
          `"${e.category.replace(/"/g, '""')}"`,
          e.amount,
          `"${(e.note || "").replace(/"/g, '""')}"`,
        ].join(",")
      )
      .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=expenses.csv");
    res.send(header + rows);
  } catch (err) {
    next(err);
  }
}

export async function createExpense(req, res, next) {
  try {
    const expense = await Expense.create({ ...req.body, user: req.user._id });
    res.status(201).json({ expense });
  } catch (err) {
    next(err);
  }
}

export async function updateExpense(req, res, next) {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json({ expense });
  } catch (err) {
    next(err);
  }
}

export async function deleteExpense(req, res, next) {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json({ message: "Expense deleted" });
  } catch (err) {
    next(err);
  }
}
