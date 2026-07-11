import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    status: { type: String, enum: ["todo", "in-progress", "done"], default: "todo" },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    labels: [{ type: String, trim: true, maxlength: 30 }],
    deadline: { type: Date, default: null },
    reminderAt: { type: Date, default: null },
    progress: { type: Number, min: 0, max: 100, default: 0 },
  },
  { timestamps: true }
);

taskSchema.index({ user: 1, status: 1 });

export default mongoose.model("Task", taskSchema);
