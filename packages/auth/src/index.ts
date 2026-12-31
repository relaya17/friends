import type { Result } from "@friends/core";
import type { Identity } from "@friends/identity";

export interface Credentials {
  readonly identifier: string;
  readonly secret: string;
}

export interface AuthenticatedSession {
  readonly identity: Identity;
  readonly sessionId: string;
  readonly expiresAt: Date;
}

export interface AuthenticationError {
  readonly code: "INVALID_CREDENTIALS" | "ACCOUNT_INACTIVE" | "SESSION_CREATION_FAILED";
  readonly message: string;
}

export interface CredentialVerifier {
  verify(credentials: Credentials): Promise<Identity | null>;
}

export interface SessionIssuer {
  issue(identity: Identity): Promise<{
    readonly sessionId: string;
    readonly expiresAt: Date;
  }>;
}

export async function authenticate(
  credentials: Credentials,
  verifier: CredentialVerifier,
  issuer: SessionIssuer
): Promise<Result<AuthenticatedSession, AuthenticationError>> {
  if (
    credentials.identifier.trim().length === 0 ||
    credentials.secret.length === 0
  ) {
    return {
      success: false,
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid credentials"
      }
    };
  }

  const identity = await verifier.verify(credentials);

  if (identity === null) {
    return {
      success: false,
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid credentials"
      }
    };
  }

  if (identity.status !== "active") {
    return {
      success: false,
      error: {
        code: "ACCOUNT_INACTIVE",
        message: "Account is not active"
      }
    };
  }

  const session = await issuer.issue(identity);

  return {
    success: true,
    value: {
      identity,
      sessionId: session.sessionId,
      expiresAt: session.expiresAt
    }
  };
}

export function isSessionValid(
  session: AuthenticatedSession,
  now: Date
): boolean {
  return (
    session.sessionId.length > 0 &&
    session.expiresAt.getTime() > now.getTime() &&
    session.identity.status === "active"
  );
}