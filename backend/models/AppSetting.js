import mongoose from "mongoose";

const appSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    value: { type: mongoose.Schema.Types.Mixed, default: null },
    description: { type: String, trim: true, maxlength: 300, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("AppSetting", appSettingSchema);
