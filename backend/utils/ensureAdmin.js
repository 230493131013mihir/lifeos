import User from "../models/User.js";

export async function ensureAdminUser() {
  const existingAdmin = await User.exists({ role: "admin" });
  if (existingAdmin) return;

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "LifeOS Admin";

  if (!email || !password) {
    console.warn("No admin user exists. Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env, then restart.");
    return;
  }

  await User.create({
    name,
    email,
    password,
    role: "admin",
    isVerified: true,
  });

  console.log(`Admin user created: ${email}`);
}
