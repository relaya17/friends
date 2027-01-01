import { describe, expect, it, vi } from "vitest";
import { syncWithServer } from "./auth-service";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

describe("Web authentication service", () => {
  it("synchronizes the Firebase ID token with the existing server endpoint", async () => {
    const user = { getIdToken: vi.fn().mockResolvedValue("firebase-id-token") };
    const signOut = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse({ user: { id: "user-1" } })
    );

    await expect(syncWithServer(user, signOut, fetcher)).resolves.toBeUndefined();

    expect(fetcher).toHaveBeenCalledWith(
      "/api/v1/auth/me",
      { headers: { Authorization: "Bearer firebase-id-token" } }
    );
    expect(signOut).not.toHaveBeenCalled();
  });

  it("signs out and reports inactive accounts when the server rejects them", async () => {
    const user = { getIdToken: vi.fn().mockResolvedValue("firebase-id-token") };
    const signOut = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse({ error: "ACCOUNT_NOT_ACTIVE" }, 403)
    );

    await expect(syncWithServer(user, signOut, fetcher))
      .rejects.toThrow("ACCOUNT_NOT_ACTIVE");
    expect(signOut).toHaveBeenCalledOnce();
  });
});
