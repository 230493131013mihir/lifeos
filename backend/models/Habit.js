import mongoose from "mongoose";

const habitSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    color: { type: String, default: "#F0A868" },
    // one entry per completed calendar day, stored as YYYY-MM-DD strings
    completedDates: [{ type: String }],
    targetPerWeek: { type: Number, default: 7, min: 1, max: 7 },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

habitSchema.methods.currentStreak = function () {
  const set = new Set(this.completedDates);
  let streak = 0;
  let cursor = new Date();
  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (set.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }
  return streak;
};

export default mongoose.model("Habit", habitSchema);
