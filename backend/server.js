import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { ensureAdminUser } from "./utils/ensureAdmin.js";

const app = createApp();

if (process.env.SKIP_DB === "true") {
  console.warn("SKIP_DB=true: starting API without MongoDB. Data routes require MongoDB to work.");
} else {
  await connectDB();
  await ensureAdminUser();
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`LifeOS AI API running on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
  console.log(`Swagger docs available at http://localhost:${PORT}/api/docs`);
});
