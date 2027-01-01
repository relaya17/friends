import { Router, type IRouter } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { requireAdmin } from "../middleware/require-admin.js";
import { database } from "../db/client.js";
import { eq } from "drizzle-orm";
import { users } from "../db/schema.js";

export const adminRouter: IRouter = Router();

adminRouter.get("/me", authenticate, requireAdmin, async (request, response) => {
  if (!database || !request.auth) {
    response.status(503).json({ error: "DATABASE_NOT_CONFIGURED" });
    return;
  }

  const [user] = await database
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      role: users.role,
      status: users.status
    })
    .from(users)
    .where(eq(users.firebaseUid, request.auth.uid))
    .limit(1);

  if (!user) {
    response.status(404).json({ error: "USER_NOT_FOUND" });
    return;
  }

  response.json({ user });
});

adminRouter.get("/dashboard", authenticate, requireAdmin, (_request, response) => {
  response.json({
    status: "available",
    message: "FRIENDS Admin API is connected"
  });
});
