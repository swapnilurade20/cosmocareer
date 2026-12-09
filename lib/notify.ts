import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { sendCosmoEmail } from "@/lib/email";
import Notification from "@/models/Notification";
import User from "@/models/User";

export async function notifyUser(input: { userId: string; title: string; message: string; href?: string; category?: "placement" | "learning" | "account" | "general"; email?: boolean }) {
  try {
    if (!mongoose.isValidObjectId(input.userId)) throw new Error("Invalid notification recipient id");
    await connectDB();
    const notification = await Notification.create({
      userId: new mongoose.Types.ObjectId(input.userId), title: input.title.slice(0, 140),
      message: input.message.slice(0, 1000), href: input.href, category: input.category ?? "general",
    });
    if (input.email === false) return notification;
    const user = await User.findById(input.userId).select("name email").lean();
    if (user?.email) {
      const base = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
      await sendCosmoEmail({
        to: user.email, name: user.name, subject: input.title, heading: input.title,
        message: input.message, actionUrl: input.href && base ? base + input.href : base || undefined,
      });
    }
    return notification;
  } catch (error) {
    console.error("Notification/email delivery failed:", error);
    return null;
  }
}

export async function notifyAdmins(input: { subject: string; heading: string; message: string; actionPath?: string }) {
  try {
    await connectDB();
    const admins = await User.find({ role: "admin", isActive: true }).select("name email").lean();
    const base = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
    await Promise.allSettled(admins.filter(a => !!a.email).map(admin => sendCosmoEmail({
      to: admin.email, name: admin.name, subject: input.subject, heading: input.heading,
      message: input.message, actionUrl: input.actionPath && base ? base + input.actionPath : base || undefined,
    })));
  } catch (error) {
    console.error("Admin email notification failed:", error);
  }
}
