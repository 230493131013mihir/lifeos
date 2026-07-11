import mongoose from "mongoose";

const journalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD, one entry per day
    mood: { type: String, enum: ["great", "good", "okay", "low", "rough"], default: "okay" },
    content: { type: String, default: "" },
    gratitude: [{ type: String, maxlength: 200 }],
  },
  { timestamps: true }
);

journalSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model("Journal", journalSchema);
