import AppSetting from "../models/AppSetting.js";
import AuditLog from "../models/AuditLog.js";
import Expense from "../models/Expense.js";
import Habit from "../models/Habit.js";
import Journal from "../models/Journal.js";
import Note from "../models/Note.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import Vault from "../models/Vault.js";

function publicAdminUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    provider: user.provider,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function getAnalytics(req, res, next) {
  try {
    const since = new Date();
    since.setDate(since.getDate() - 30);

    const [
      users,
      verifiedUsers,
      tasks,
      notes,
      habits,
      expenses,
      vaultItems,
      journalEntries,
      recentUsers,
      recentLogs,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isVerified: true }),
      Task.countDocuments(),
      Note.countDocuments(),
      Habit.countDocuments(),
      Expense.countDocuments(),
      Vault.countDocuments(),
      Journal.countDocuments(),
      User.countDocuments({ createdAt: { $gte: since } }),
      AuditLog.countDocuments({ createdAt: { $gte: since } }),
    ]);

    const expenseTotals = await Expense.aggregate([
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);

    const money = expenseTotals.reduce(
      (acc, item) => ({ ...acc, [item._id]: item.total }),
      { income: 0, expense: 0 }
    );

    res.json({
      users,
      verifiedUsers,
      recentUsers,
      recentLogs,
      modules: { tasks, notes, habits, expenses, vaultItems, journalEntries },
      money: { ...money, balance: money.income - money.expense },
    });
  } catch (err) {
    next(err);
  }
}

export async function getUsers(req, res, next) {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    res.json({ users: users.map(publicAdminUser), total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const allowed = ["name", "role", "isVerified", "theme"];
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => allowed.includes(key))
    );

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user: publicAdminUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({ message: "Admins cannot delete their own account" });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await Promise.all([
      Task.deleteMany({ user: user._id }),
      Note.deleteMany({ user: user._id }),
      Habit.deleteMany({ user: user._id }),
      Expense.deleteMany({ user: user._id }),
      Vault.deleteMany({ user: user._id }),
      Journal.deleteMany({ user: user._id }),
    ]);

    res.json({ message: "User and related data deleted" });
  } catch (err) {
    next(err);
  }
}

export async function getLogs(req, res, next) {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (status) filter.statusCode = Number(status);
    const skip = (Number(page) - 1) * Number(limit);

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate("user", "name email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      AuditLog.countDocuments(filter),
    ]);

    res.json({ logs, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
}

export async function getReports(req, res, next) {
  try {
    const moduleUsage = await AuditLog.aggregate([
      { $match: { path: { $regex: "^/api/(tasks|notes|habits|expenses|vault|journal)" } } },
      {
        $group: {
          _id: { $arrayElemAt: [{ $split: ["$path", "/"] }, 2] },
          requests: { $sum: 1 },
          avgDurationMs: { $avg: "$durationMs" },
        },
      },
      { $sort: { requests: -1 } },
    ]);

    const userRoles = await User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]);
    const recentErrors = await AuditLog.find({ statusCode: { $gte: 400 } })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ moduleUsage, userRoles, recentErrors });
  } catch (err) {
    next(err);
  }
}

export async function getSettings(req, res, next) {
  try {
    const defaults = [
      { key: "maintenanceMode", value: false, description: "Temporarily restrict non-admin access." },
      { key: "registrationOpen", value: true, description: "Allow new users to create accounts." },
      { key: "supportEmail", value: "support@lifeos.ai", description: "Public support contact." },
    ];

    for (const setting of defaults) {
      await AppSetting.updateOne({ key: setting.key }, { $setOnInsert: setting }, { upsert: true });
    }

    const settings = await AppSetting.find().sort({ key: 1 });
    res.json({ settings });
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const settings = Array.isArray(req.body.settings) ? req.body.settings : [];
    const updated = [];

    for (const setting of settings) {
      if (!setting.key) continue;
      const doc = await AppSetting.findOneAndUpdate(
        { key: setting.key },
        { value: setting.value, description: setting.description || "" },
        { new: true, upsert: true, runValidators: true }
      );
      updated.push(doc);
    }

    res.json({ settings: updated });
  } catch (err) {
    next(err);
  }
}
