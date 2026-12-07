import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { readSession, SESSION_COOKIE } from "@/lib/session";

export type AppRole = "student" | "teacher" | "employee" | "counsellor" | "employer" | "admin";
export type AppProfile = {
  id: string; name: string; email: string; phone: string; role: AppRole;
  isActive: boolean; preferredLanguage: string; permissions: string[];
};

export async function getCurrentProfile(): Promise<AppProfile | null> {
  try {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const session = await readSession(token);
    if (!session) return null;
    await connectDB();
    const user = await User.findById(session.userId).select("name email phone role preferredLanguage isActive permissions").lean();
    if (!user || !user.isActive) return null;
    return {
      id: String(user._id), name: user.name, email: user.email, phone: user.phone ?? "",
      role: user.role, isActive: user.isActive, preferredLanguage: user.preferredLanguage,
      permissions: user.permissions ?? [],
    };
  } catch (error) {
    console.error("MongoDB profile lookup failed:", error);
    return null;
  }
}
