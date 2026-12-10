import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type DatabaseErrorCode =
  | "MONGODB_NOT_CONFIGURED"
  | "AUTH_SECRET_NOT_CONFIGURED"
  | "AUTHENTICATION_FAILED"
  | "NETWORK_ACCESS_DENIED"
  | "DNS_LOOKUP_FAILED"
  | "NETWORK_TIMEOUT"
  | "INVALID_CONNECTION_STRING"
  | "TLS_ERROR"
  | "MONGODB_CONNECTION_FAILED";

function classifyDatabaseError(error: unknown): { code: DatabaseErrorCode; message: string } {
  const candidate = error as { name?: string; code?: string | number; message?: string };
  const name = String(candidate?.name ?? "");
  const raw = String(candidate?.message ?? error ?? "").toLowerCase();
  const driverCode = String(candidate?.code ?? "");

  if (/authentication failed|bad auth|auth failed/.test(raw) || driverCode === "18" || name === "MongoServerError" && driverCode === "18") {
    return { code: "AUTHENTICATION_FAILED", message: "MongoDB rejected the database username or password. Check the Atlas database user and the credentials in MONGODB_URI." };
  }
  if (/not whitelisted|whitelist|ip address.*not|access denied.*ip|could not connect to any servers in your mongodb atlas cluster/.test(raw) && /ip|whitelist|atlas/.test(raw)) {
    return { code: "NETWORK_ACCESS_DENIED", message: "MongoDB Atlas is not allowing this server's network connection. Check Atlas Network Access and the Hostinger outbound IP." };
  }
  if (/querysrv|enotfound|eai_again|getaddrinfo/.test(raw)) {
    return { code: "DNS_LOOKUP_FAILED", message: "The MongoDB cluster hostname could not be resolved. Check the hostname in MONGODB_URI and the server DNS." };
  }
  if (/timed out|timeout|etimedout|server selection/.test(raw)) {
    return { code: "NETWORK_TIMEOUT", message: "The application could not reach a MongoDB server before the connection timed out. Check Atlas Network Access, DNS, and outbound connectivity." };
  }
  if (/invalid scheme|invalid connection string|must start with|mongodb\+srv/.test(raw) && /invalid|must start|scheme/.test(raw)) {
    return { code: "INVALID_CONNECTION_STRING", message: "MONGODB_URI is not a valid MongoDB connection string. Check its format and special-character encoding." };
  }
  if (/tls|ssl|certificate/.test(raw)) {
    return { code: "TLS_ERROR", message: "The secure connection to MongoDB failed. Check the runtime and TLS/network configuration." };
  }
  return { code: "MONGODB_CONNECTION_FAILED", message: "MongoDB connection failed for an unclassified reason. Check the Hostinger application logs for the detailed server-side error." };
}

export async function GET() {
  const checks = {
    mongodbConfigured: Boolean(process.env.MONGODB_URI),
    authSecretConfigured: Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32),
    database: "not_checked" as "not_checked" | "connected" | "failed",
    mongooseReadyState: mongoose.connection.readyState,
  };

  let status = 200;
  let databaseError: { code: DatabaseErrorCode; message: string } | undefined;

  if (!checks.mongodbConfigured) {
    status = 503;
    databaseError = { code: "MONGODB_NOT_CONFIGURED", message: "MONGODB_URI is missing from the Hostinger Node.js environment variables." };
  } else if (!checks.authSecretConfigured) {
    status = 503;
    databaseError = { code: "AUTH_SECRET_NOT_CONFIGURED", message: "AUTH_SECRET is missing or shorter than 32 characters." };
  } else {
    try {
      await connectDB();
      if (!mongoose.connection.db) throw new Error("MongoDB connection established without an available database handle");
      await mongoose.connection.db.admin().ping();
      checks.database = "connected";
      checks.mongooseReadyState = mongoose.connection.readyState;
    } catch (error) {
      checks.database = "failed";
      status = 503;
      databaseError = classifyDatabaseError(error);
      checks.mongooseReadyState = mongoose.connection.readyState;
      console.error("Auth health database check failed:", error);
    }
  }

  return NextResponse.json(
    { ok: status === 200, service: "CosmoCareer authentication", checks, ...(databaseError ? { databaseError } : {}) },
    { status, headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
