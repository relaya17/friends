import dotenv from "dotenv";
import { resolve } from "node:path";
dotenv.config({ path: resolve(process.cwd(), "../../.env") });
import { z } from "zod";

const firebaseServiceAccountSchema = z.object({
  project_id: z.string().min(1),
  client_email: z.string().email(),
  private_key: z.string().min(1)
}).passthrough();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "staging", "production"]).default("development"),
  HOST: z.string().default(
    process.env.NODE_ENV === "production" ||
      process.env.RAILWAY_ENVIRONMENT_NAME === "production"
      ? "0.0.0.0"
      : "127.0.0.1"
  ),
    PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().url().optional(),
  FIREBASE_PROJECT_ID: z.string().optional(),
  ADMIN_EMAILS: z.string().default("").transform((value) =>
    value
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  ),
  FIREBASE_SERVICE_ACCOUNT_JSON: z.string().optional().transform((value, context) => {
    if (!value) return undefined;
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(value);
    } catch {
      context.addIssue({
        code: "custom",
        message: "FIREBASE_SERVICE_ACCOUNT_JSON must be valid JSON"
      });
      return z.NEVER;
    }

    const parsedAccount = firebaseServiceAccountSchema.safeParse(parsedJson);
    if (!parsedAccount.success) {
      context.addIssue({
        code: "custom",
        message: "FIREBASE_SERVICE_ACCOUNT_JSON must contain project_id, client_email, and private_key"
      });
      return z.NEVER;
    }

    return {
      projectId: parsedAccount.data.project_id,
      clientEmail: parsedAccount.data.client_email,
      privateKey: parsedAccount.data.private_key
    };
  })
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const details = result.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid server configuration: ${details}`);
}

export const env = result.data;
