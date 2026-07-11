import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, trim: true, maxlength: 200, default: "Untitled" },
    content: { type: String, default: "" }, // markdown or rich text
    folder: { type: String, trim: true, default: "General" },
    tags: [{ type: String, trim: true, maxlength: 30 }],
    imageUrl: { type: String, default: "" }, // Cloudinary URL
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

noteSchema.index({ user: 1, folder: 1 });
noteSchema.index({ title: "text", content: "text", tags: "text" });

export default mongoose.model("Note", noteSchema);
