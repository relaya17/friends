import { and, eq } from "drizzle-orm";
import { getFirebaseAdminAuth } from "../services/firebase-auth.js";
import { database } from "../db/client.js";
import { users } from "../db/schema.js";
import { env } from "../config/env.js";

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();

  if (!email || !env.ADMIN_EMAILS.includes(email)) {
    throw new Error("Email is missing or not in ADMIN_EMAILS");
  }

  if (!database) {
    throw new Error("DATABASE_NOT_CONFIGURED");
  }

  const firebaseUser = await getFirebaseAdminAuth().getUserByEmail(email);

  if (
    !firebaseUser.emailVerified ||
    firebaseUser.disabled ||
    firebaseUser.email?.toLowerCase() !== email
  ) {
    throw new Error("Firebase account is not eligible for admin access");
  }

  const [existing] = await database
    .select({
      firebaseUid: users.firebaseUid,
      email: users.email,
      role: users.role,
      status: users.status
    })
    .from(users)
    .where(eq(users.firebaseUid, firebaseUser.uid))
    .limit(1);

  if (!existing) {
    throw new Error("USER_NOT_FOUND: Sign in to the parent app first");
  }

  if (
    existing.email?.toLowerCase() !== email ||
    existing.status !== "active"
  ) {
    throw new Error("Database user email or status does not match");
  }

  const [updated] = await database
    .update(users)
    .set({
      role: "admin",
      updatedAt: new Date()
    })
    .where(
      and(
        eq(users.firebaseUid, firebaseUser.uid),
        eq(users.email, email),
        eq(users.status, "active")
      )
    )
    .returning({
      email: users.email,
      role: users.role,
      status: users.status
    });

  if (!updated || updated.role !== "admin") {
    throw new Error("ADMIN_PROMOTION_FAILED");
  }

  console.log("Admin account successfully activated:", updated.email);
}

main().catch((error: unknown) => {
  console.error(
    "Admin provisioning failed:",
    error instanceof Error ? error.message : "Unknown error"
  );
  process.exitCode = 1;
});
