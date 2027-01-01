import { eq } from "drizzle-orm";
import type { RequestHandler } from "express";
import { database } from "../db/client.js";
import { users } from "../db/schema.js";
import { env } from "../config/env.js";

export const requireAdmin: RequestHandler = async (
  request,
  response,
  next
) => {
  if (!request.auth) {
    response.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }

  if (!request.auth.emailVerified || !request.auth.email) {
    response.status(403).json({ error: "VERIFIED_EMAIL_REQUIRED" });
    return;
  }

  const allowed = env.ADMIN_EMAILS.includes(
    request.auth.email.toLowerCase()
  );

  if (!allowed) {
    response.status(403).json({ error: "ADMIN_EMAIL_NOT_ALLOWED" });
    return;
  }

  if (!database) {
    response.status(503).json({ error: "DATABASE_NOT_CONFIGURED" });
    return;
  }

  try {
    const [user] = await database
      .select({
        role: users.role,
        status: users.status
      })
      .from(users)
      .where(eq(users.firebaseUid, request.auth.uid))
      .limit(1);

    if (!user || user.role !== "admin" || user.status !== "active") {
      response.status(403).json({ error: "ADMIN_ACCESS_DENIED" });
      return;
    }

    next();
  } catch {
    response.status(500).json({
      error: "ADMIN_AUTHORIZATION_FAILED"
    });
  }
};