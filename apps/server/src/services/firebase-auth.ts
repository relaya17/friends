import {
  applicationDefault,
  cert,
  getApps,
  initializeApp
} from "firebase-admin/app";
import { getAuth, type DecodedIdToken } from "firebase-admin/auth";
import { env } from "../config/env.js";

function getFirebaseAuth() {
  if (!env.FIREBASE_PROJECT_ID) {
    throw new Error("FIREBASE_PROJECT_ID is not configured");
  }

  const existing = getApps().find(
    (app) => app.options.projectId === env.FIREBASE_PROJECT_ID
  );

  const app = existing ?? initializeApp({
    credential: env.FIREBASE_SERVICE_ACCOUNT_JSON
      ? cert(env.FIREBASE_SERVICE_ACCOUNT_JSON)
      : applicationDefault(),
    projectId: env.FIREBASE_PROJECT_ID
  });

  return getAuth(app);
}

export function getFirebaseAdminAuth() {
  return getFirebaseAuth();
}

export async function verifyFirebaseToken(
  token: string
): Promise<DecodedIdToken> {
  return getFirebaseAuth().verifyIdToken(token);
}