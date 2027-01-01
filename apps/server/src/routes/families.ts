import { Router, type RequestHandler, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { database } from "../db/client.js";
import { families, familyMembers, children } from "../db/schema.js";
import { authenticate } from "../middleware/authenticate.js";
import { syncFirebaseUser } from "../services/user-sync.js";

export const familiesRouter: IRouter = Router();

familiesRouter.use(authenticate);

const familyInput = z.object({
  name: z.string().trim().min(1).max(160)
});

const childInput = z.object({
  displayName: z.string().trim().min(1).max(120),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()
});

const unavailable: RequestHandler = (_request, response) => {
  response.status(503).json({ error: "DATABASE_NOT_CONFIGURED" });
};

familiesRouter.get("/", async (request, response) => {
  const db = database;
  if (!db) return unavailable(request, response, () => undefined);
  if (!request.auth) {
    response.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }

  const user = await syncFirebaseUser({
    uid: request.auth.uid,
    email: request.auth.email,
    displayName: request.auth.displayName
  });

  if (!user) {
    response.status(500).json({ error: "USER_SYNC_FAILED" });
    return;
  }

  const result = await db
    .select({
      id: families.id,
      name: families.name,
      createdAt: families.createdAt
    })
    .from(familyMembers)
    .innerJoin(families, eq(familyMembers.familyId, families.id))
    .where(eq(familyMembers.userId, user.id));

  response.json({ families: result });
});

familiesRouter.post("/", async (request, response) => {
  const db = database;
  if (!db) {
    response.status(503).json({ error: "DATABASE_NOT_CONFIGURED" });
    return;
  }
  if (!request.auth) {
    response.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }

  const parsed = familyInput.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: "VALIDATION_ERROR",
      details: parsed.error.issues
    });
    return;
  }

  const user = await syncFirebaseUser({
    uid: request.auth.uid,
    email: request.auth.email,
    displayName: request.auth.displayName
  });

  if (!user || user.status !== "active") {
    response.status(403).json({ error: "ACCOUNT_NOT_ACTIVE" });
    return;
  }

  const family = await db.transaction(async (tx) => {
    const createdFamilies = await tx
      .insert(families)
      .values({ name: parsed.data.name })
      .returning();

    const createdFamily = createdFamilies[0];

    if (!createdFamily) {
      throw new Error("FAMILY_CREATION_FAILED");
    }

    await tx.insert(familyMembers).values({
      familyId: createdFamily.id,
      userId: user.id,
      role: "parent"
    });

    return createdFamily;
  });

  response.status(201).json({ family });
});

familiesRouter.get("/:familyId/children", async (request, response) => {
  const db = database;
  if (!db) {
    response.status(503).json({ error: "DATABASE_NOT_CONFIGURED" });
    return;
  }
  if (!request.auth) {
    response.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }

  const familyId = z.string().uuid().safeParse(request.params.familyId);
  if (!familyId.success) {
    response.status(400).json({ error: "INVALID_FAMILY_ID" });
    return;
  }

  const user = await syncFirebaseUser({
    uid: request.auth.uid,
    email: request.auth.email,
    displayName: request.auth.displayName
  });

  if (!user) {
    response.status(500).json({ error: "USER_SYNC_FAILED" });
    return;
  }

  const [membership] = await db
    .select({ id: familyMembers.id })
    .from(familyMembers)
    .where(and(
      eq(familyMembers.familyId, familyId.data),
      eq(familyMembers.userId, user.id)
    ))
    .limit(1);

  if (!membership) {
    response.status(404).json({ error: "FAMILY_NOT_FOUND" });
    return;
  }

  const result = await db
    .select()
    .from(children)
    .where(eq(children.familyId, familyId.data));

  response.json({ children: result });
});

familiesRouter.post("/:familyId/children", async (request, response) => {
  const db = database;
  if (!db) {
    response.status(503).json({ error: "DATABASE_NOT_CONFIGURED" });
    return;
  }
  if (!request.auth) {
    response.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }

  const familyId = z.string().uuid().safeParse(request.params.familyId);
  const parsed = childInput.safeParse(request.body);

  if (!familyId.success || !parsed.success) {
    response.status(400).json({ error: "VALIDATION_ERROR" });
    return;
  }

  const user = await syncFirebaseUser({
    uid: request.auth.uid,
    email: request.auth.email,
    displayName: request.auth.displayName
  });

  if (!user || user.status !== "active") {
    response.status(403).json({ error: "ACCOUNT_NOT_ACTIVE" });
    return;
  }

  const [membership] = await db
    .select({ id: familyMembers.id })
    .from(familyMembers)
    .where(and(
      eq(familyMembers.familyId, familyId.data),
      eq(familyMembers.userId, user.id)
    ))
    .limit(1);

  if (!membership) {
    response.status(404).json({ error: "FAMILY_NOT_FOUND" });
    return;
  }

  const [child] = await db
    .insert(children)
    .values({
      familyId: familyId.data,
      displayName: parsed.data.displayName,
      birthDate: parsed.data.birthDate
    })
    .returning();

  response.status(201).json({ child });
});
