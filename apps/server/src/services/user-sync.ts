import { and, eq, ne } from "drizzle-orm";
import { database } from "../db/client.js";
import { users } from "../db/schema.js";

export interface FirebaseUserInput {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export async function syncFirebaseUser(input: FirebaseUserInput) {
  if (!database) {
    throw new Error("DATABASE_NOT_CONFIGURED");
  }

  if (input.email) {
    const [existingEmail] = await database
      .select({ firebaseUid: users.firebaseUid })
      .from(users)
      .where(
        and(
          eq(users.email, input.email),
          ne(users.firebaseUid, input.uid)
        )
      )
      .limit(1);

    if (existingEmail) {
      throw new Error("EMAIL_ALREADY_IN_USE");
    }
  }

  const [user] = await database
    .insert(users)
    .values({
      firebaseUid: input.uid,
      email: input.email,
      displayName: input.displayName
    })
    .onConflictDoUpdate({
      target: users.firebaseUid,
      set: {
        email: input.email,
        displayName: input.displayName,
        updatedAt: new Date()
      }
    })
    .returning({
      id: users.id,
      firebaseUid: users.firebaseUid,
      email: users.email,
      displayName: users.displayName,
      role: users.role,
      status: users.status
    });

  return user;
}
