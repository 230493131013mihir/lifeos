import mongoose from "mongoose";

const vaultSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    username: { type: String, trim: true, default: "" },
    // AES-256-GCM ciphertext + iv + authTag, never store plaintext
    encryptedPassword: { type: String, required: true },
    iv: { type: String, required: true },
    authTag: { type: String, required: true },
    url: { type: String, trim: true, default: "" },
    folder: { type: String, trim: true, default: "General" },
    notes: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { timestamps: true }
);

vaultSchema.index({ user: 1, folder: 1 });

export default mongoose.model("Vault", vaultSchema);
