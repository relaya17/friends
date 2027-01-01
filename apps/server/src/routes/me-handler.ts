import type { RequestHandler } from "express";
import { syncFirebaseUser } from "../services/user-sync.js";

export const meHandler: RequestHandler = async (request, response, next) => {
  if (!request.auth) {
    response.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }

  try {
    const user = await syncFirebaseUser({
      uid: request.auth.uid,
      email: request.auth.email,
      displayName: request.auth.displayName
    });

    if (!user) {
      response.status(500).json({ error: "USER_SYNC_FAILED" });
      return;
    }

    if (user.status !== "active") {
      response.status(403).json({ error: "ACCOUNT_NOT_ACTIVE" });
      return;
    }

    response.json({ user });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_ALREADY_IN_USE") {
      response.status(409).json({ error: "EMAIL_ALREADY_IN_USE" });
      return;
    }

    next(error);
  }
};
