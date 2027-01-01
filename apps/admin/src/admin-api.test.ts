import { describe, expect, it, vi } from "vitest";
import { AdminApiError, fetchAdminSession, fetchApiHealth } from "./admin-api";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

describe("Admin API client", () => {
  it("verifies the admin role before requesting the dashboard", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({
        user: {
          id: "admin-1",
          email: "admin@example.test",
          displayName: "Admin",
          role: "admin",
          status: "active"
        }
      }))
      .mockResolvedValueOnce(jsonResponse({
        status: "available",
        message: "Admin API connected"
      }));

    const result = await fetchAdminSession("firebase-id-token", fetcher);

    expect(result.user.role).toBe("admin");
    expect(result.user.status).toBe("active");
    expect(fetcher).toHaveBeenNthCalledWith(
      1,
      "/api/v1/admin/me",
      { headers: { Authorization: "Bearer firebase-id-token" } }
    );
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      "/api/v1/admin/dashboard",
      { headers: { Authorization: "Bearer firebase-id-token" } }
    );
  });

  it("does not request the dashboard when the server denies admin access", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ error: "ADMIN_ACCESS_DENIED" }, 403));

    await expect(fetchAdminSession("firebase-id-token", fetcher))
      .rejects.toMatchObject<Partial<AdminApiError>>({
        status: 403,
        code: "ADMIN_ACCESS_DENIED"
      });

    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("rejects malformed admin identity responses", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({
        user: {
          id: "user-1",
          email: "parent@example.test",
          displayName: null,
          role: "parent",
          status: "active"
        }
      }));

    await expect(fetchAdminSession("firebase-id-token", fetcher))
      .rejects.toThrow("INVALID_ADMIN_IDENTITY_RESPONSE");

    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("reports degraded health from the API response rather than treating HTTP 503 as online", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(
      jsonResponse({
        status: "degraded",
        database: "unavailable",
        service: "FRIENDS API",
        version: "v1",
        timestamp: "2027-01-01T00:00:00.000Z"
      }, 503)
    );

    await expect(fetchApiHealth(fetcher)).resolves.toEqual({
      status: "degraded",
      database: "unavailable"
    });
  });
});
