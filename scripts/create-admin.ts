import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "../lib/db";
import User from "../models/User";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "CosmoCareer Admin";
  if (!email || !password || password.length < 14) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (minimum 14 characters) in the server environment.");
  }
  await connectDB();
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await User.findOne({ email }).select("+passwordHash");
  if (existing) {
    existing.name = name;
    existing.passwordHash = passwordHash;
    existing.role = "admin";
    existing.isActive = true;
    await existing.save();
  } else {
    await User.create({ name, email, passwordHash, role: "admin", isActive: true, preferredLanguage: "en", permissions: [] });
  }
  console.log("MongoDB administrator account is ready.");
  console.log("Sign in using ADMIN_EMAIL and ADMIN_PASSWORD.");
}
main().catch((error) => {
  console.error("MongoDB admin bootstrap failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
