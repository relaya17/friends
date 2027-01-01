import { Router, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import {
  isValidParentalControlSettings,
  type ParentalControlSettings
} from "@friends/parental-controls";
import { database } from "../db/client.js";
import { children, familyMembers, parentalControls } from "../db/schema.js";
import { authenticate } from "../middleware/authenticate.js";
import { syncFirebaseUser } from "../services/user-sync.js";

export const parentalControlsRouter: IRouter = Router();

parentalControlsRouter.use(authenticate);

const contentTypes = [
  "song",
  "music",
  "video",
  "animation",
  "story",
  "game",
  "learning-activity"
] as const;

const settingsInput = z.object({
  allowedContentTypes: z.array(z.enum(contentTypes)).max(7),
  dailyScreenTimeLimitMinutes: z.number().int().min(0).max(1440),
  contentBlocked: z.boolean(),
  requireParentApprovalForNewContent: z.boolean()
}).strict();

async function getAuthorizedChild(
  childId: string,
  uid: string,
  email: string | null,
  displayName: string | null
) {
  const db = database;
  if (!db) return null;

  const user = await syncFirebaseUser({ uid, email, displayName });

  if (!user || user.status !== "active") return null;

  const rows = await db
    .select({ childId: children.id })
    .from(children)
    .innerJoin(
      familyMembers,
      eq(children.familyId, familyMembers.familyId)
    )
    .where(and(
      eq(children.id, childId),
      eq(familyMembers.userId, user.id)
    ))
    .limit(1);

  return rows[0] ?? null;
}

parentalControlsRouter.get("/children/:childId", async (request, response) => {
  const db = database;
  if (!db) {
    response.status(503).json({ error: "DATABASE_NOT_CONFIGURED" });
    return;
  }

  if (!request.auth) {
    response.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }

  const childId = z.string().uuid().safeParse(request.params.childId);
  if (!childId.success) {
    response.status(400).json({ error: "INVALID_CHILD_ID" });
    return;
  }

  const authorized = await getAuthorizedChild(
    childId.data,
    request.auth.uid,
    request.auth.email,
    request.auth.displayName
  );

  if (!authorized) {
    response.status(404).json({ error: "CHILD_NOT_FOUND" });
    return;
  }

  const rows = await db
    .select()
    .from(parentalControls)
    .where(eq(parentalControls.childId, childId.data))
    .limit(1);

  response.json({ settings: rows[0]?.settings ?? null });
});

parentalControlsRouter.put("/children/:childId", async (request, response) => {
  const db = database;
  if (!db) {
    response.status(503).json({ error: "DATABASE_NOT_CONFIGURED" });
    return;
  }

  if (!request.auth) {
    response.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }

  const childId = z.string().uuid().safeParse(request.params.childId);
  const parsed = settingsInput.safeParse(request.body);

  if (!childId.success || !parsed.success) {
    response.status(400).json({
      error: "VALIDATION_ERROR",
      details: parsed.success ? undefined : parsed.error.issues
    });
    return;
  }

  const authorized = await getAuthorizedChild(
    childId.data,
    request.auth.uid,
    request.auth.email,
    request.auth.displayName
  );

  if (!authorized) {
    response.status(404).json({ error: "CHILD_NOT_FOUND" });
    return;
  }

  const settings: ParentalControlSettings = {
    childId: childId.data,
    ...parsed.data
  };

  if (!isValidParentalControlSettings(settings)) {
    response.status(400).json({ error: "INVALID_PARENTAL_SETTINGS" });
    return;
  }

  const settingsRecord: Record<string, unknown> = {
    childId: settings.childId,
    allowedContentTypes: [...settings.allowedContentTypes],
    dailyScreenTimeLimitMinutes: settings.dailyScreenTimeLimitMinutes,
    contentBlocked: settings.contentBlocked,
    requireParentApprovalForNewContent:
      settings.requireParentApprovalForNewContent
  };

  const rows = await db
    .insert(parentalControls)
    .values({
      childId: childId.data,
      settings: settingsRecord
    })
    .onConflictDoUpdate({
      target: parentalControls.childId,
      set: {
        settings: settingsRecord,
        updatedAt: new Date()
      }
    })
    .returning();

  response.json({ settings: rows[0]?.settings ?? settingsRecord });
});
