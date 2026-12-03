import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { createSession, SESSION_COOKIE } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(72),
  phone: z.string().trim().max(20).optional(),
  preferredLanguage: z.enum(["en", "hi"]).default("en")
});

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(
        "Check your details. Use a valid email and a password of at least 10 characters.",
        400
      );
    }

    // Check session configuration before creating a database record. This
    // avoids saving an account when the server cannot issue its login cookie.
    const authSecret = process.env.AUTH_SECRET;
    if (!authSecret || authSecret.length < 32) {
      console.error("Register configuration error: AUTH_SECRET is missing or shorter than 32 characters");
      return errorResponse("Account registration is temporarily unavailable. Please contact support.", 503);
    }

    await connectDB();

    const email = parsed.data.email.toLowerCase();
    const existing = await User.exists({ email });
    if (existing) {
      return errorResponse("An account with this email already exists. Please sign in.", 409);
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = new User({
      ...parsed.data,
      email,
      passwordHash,
      role: "student",
      isActive: true
    });

    // Sign the session before saving, so a signing/configuration error cannot
    // leave behind a newly-created account that the user cannot sign into.
    const token = await createSession({
      userId: String(user._id),
      role: user.role,
      email: user.email
    });

    await user.save();

    const response = NextResponse.json(
      {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role
        }
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );

    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });

    return response;
  } catch (error) {
    const err = error as { code?: number; name?: string; message?: string };

    if (err?.code === 11000) {
      return errorResponse("An account with this email already exists. Please sign in.", 409);
    }

    // Log the server-side cause for Hostinger diagnostics, without logging
    // submitted passwords, session tokens or the MongoDB connection string.
    console.error("Register error:", {
      name: err?.name || "UnknownError",
      code: err?.code,
      message: err?.message || "No error message"
    });

    if (err?.name === "ValidationError" || err?.name === "CastError") {
      return errorResponse("Some account details are invalid. Please check the form and try again.", 400);
    }

    if (
      err?.name === "MongoServerSelectionError" ||
      err?.name === "MongoNetworkError" ||
      err?.name === "MongooseServerSelectionError"
    ) {
      return errorResponse("The database is temporarily unavailable. Please try again shortly.", 503);
    }

    return errorResponse("Unable to create account right now. Please try again.", 500);
  }
}
