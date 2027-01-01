import type { RequestHandler } from "express";
import { verifyFirebaseToken } from "../services/firebase-auth.js";

export interface AuthenticatedUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
}

export const authenticate: RequestHandler = async (
  request,
  response,
  next
) => {
  const authorization = request.header("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!match?.[1]) {
    response.status(401).json({
      error: "UNAUTHORIZED",
      message: "Authentication token is required"
    });
    return;
  }

  try {
    const decoded = await verifyFirebaseToken(match[1]);

    request.auth = {
      uid: decoded.uid,
      email: decoded.email ?? null,
      emailVerified: decoded.email_verified === true,
      displayName: decoded.name ?? null
    };

    next();
  } catch {
    response.status(401).json({
      error: "INVALID_TOKEN",
      message: "Authentication token is invalid or expired"
    });
  }
};
