import { describe, expect, it } from "vitest";
import { authenticate, isSessionValid } from "./index.js";
import { createIdentity, createUserId } from "@friends/identity";

const identity = createIdentity(createUserId("parent_123"), ["parent"]);

describe("Authentication", () => {
  it("creates a session for valid credentials", async () => {
    const result = await authenticate(
      { identifier: "parent@example.com", secret: "secret" },
      { verify: async () => identity },
      {
        issue: async () => ({
          sessionId: "session_1",
          expiresAt: new Date("2030-01-01T00:00:00Z")
        })
      }
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.value.sessionId).toBe("session_1");
    }
  });

  it("rejects empty credentials", async () => {
    const result = await authenticate(
      { identifier: " ", secret: "" },
      { verify: async () => identity },
      { issue: async () => ({ sessionId: "s", expiresAt: new Date() }) }
    );

    expect(result.success).toBe(false);
  });

  it("rejects unknown identities", async () => {
    const result = await authenticate(
      { identifier: "unknown", secret: "secret" },
      { verify: async () => null },
      { issue: async () => ({ sessionId: "s", expiresAt: new Date() }) }
    );

    expect(result.success).toBe(false);
  });

  it("rejects inactive accounts", async () => {
    const suspended = { ...identity, status: "suspended" as const };

    const result = await authenticate(
      { identifier: "parent", secret: "secret" },
      { verify: async () => suspended },
      { issue: async () => ({ sessionId: "s", expiresAt: new Date() }) }
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe("ACCOUNT_INACTIVE");
    }
  });

  it("validates session expiration", () => {
    const session = {
      identity,
      sessionId: "session_1",
      expiresAt: new Date("2030-01-01T00:00:00Z")
    };

    expect(isSessionValid(session, new Date("2029-01-01"))).toBe(true);
    expect(isSessionValid(session, new Date("2031-01-01"))).toBe(false);
  });
});