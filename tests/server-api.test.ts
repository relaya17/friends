import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  selectResults: [] as unknown[][],
  insertResults: [] as unknown[][],
  databaseHealth: "connected" as "connected" | "not_configured" | "unavailable"
}));

vi.mock("../apps/server/src/db/client.js", () => {
  const query = (results: unknown[][]) => {
    const result = results.shift() ?? [];
    const builder = {
      from() {
        return builder;
      },
      innerJoin() {
        return builder;
      },
      where() {
        return builder;
      },
      limit() {
        return builder;
      },
      values() {
        return builder;
      },
      onConflictDoUpdate() {
        return builder;
      },
      returning() {
        return builder;
      },
      then(
        onFulfilled?: (value: unknown[]) => unknown,
        onRejected?: (reason: unknown) => unknown
      ) {
        return Promise.resolve(result).then(onFulfilled, onRejected);
      }
    };

    return builder;
  };

  const database = {
    select: () => query(state.selectResults),
    insert: () => query(state.insertResults),
    transaction: (callback: (transaction: typeof database) => unknown) =>
      callback(database)
  };

  return {
    database,
    checkDatabase: async () => state.databaseHealth,
    closeDatabase: async () => undefined
  };
});

vi.mock("../apps/server/src/services/firebase-auth.js", () => ({
  verifyFirebaseToken: async (token: string) => {
    if (token === "parent-a-token") {
      return {
        uid: "parent-a",
        email: "parent-a@example.test",
        email_verified: true,
        name: "Parent A"
      };
    }
    if (token === "parent-b-token") {
      return {
        uid: "parent-b",
        email: "parent-b@example.test",
        email_verified: true,
        name: "Parent B"
      };
    }
    throw new Error("invalid token");
  }
}));

vi.mock("../apps/server/src/services/user-sync.js", () => ({
  syncFirebaseUser: async ({ uid }: { uid: string }) => ({
    id: `user-${uid}`,
    firebaseUid: uid,
    status: "active"
  })
}));

import { app } from "../apps/server/src/app.js";

const familyId = "11111111-1111-4111-8111-111111111111";
const childId = "22222222-2222-4222-8222-222222222222";
const settings = {
  allowedContentTypes: ["song", "story"],
  dailyScreenTimeLimitMinutes: 45,
  contentBlocked: false,
  requireParentApprovalForNewContent: true
};

let server: ReturnType<typeof app.listen>;
let baseUrl: string;

beforeAll(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("The API test server did not bind to a TCP port");
  }
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

beforeEach(() => {
  state.selectResults = [];
  state.insertResults = [];
  state.databaseHealth = "connected";
});

async function request(
  path: string,
  options: {
    token?: string;
    method?: string;
    body?: unknown;
  } = {}
) {
  const headers: Record<string, string> = {};
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";

  return fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
}

describe("FRIENDS API HTTP routes", () => {
  it.each(["not_configured", "unavailable"] as const)(
    "reports database state %s as unhealthy",
    async (databaseHealth) => {
      state.databaseHealth = databaseHealth;

      const response = await request("/api/v1/health");
      const body = await response.json();

      expect(response.status).toBe(503);
      expect(body).toMatchObject({ status: "degraded", database: databaseHealth });
    }
  );

  it("rejects requests without a Firebase bearer token", async () => {
    const familyResponse = await request("/api/v1/families");
    const controlsResponse = await request(
      `/api/v1/parental-controls/children/${childId}`
    );

    expect(familyResponse.status).toBe(401);
    expect(controlsResponse.status).toBe(401);
  });

  it("rejects invalid Firebase tokens", async () => {
    const response = await request("/api/v1/auth/me", {
      token: "expired-or-invalid-token"
    });

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({ error: "INVALID_TOKEN" });
  });

  it("creates a family and child, then lists that child's family membership", async () => {
    const family = { id: familyId, name: "Test family" };
    const child = { id: childId, familyId, displayName: "Test child" };
    state.insertResults.push([family], []);

    const createFamily = await request("/api/v1/families", {
      token: "parent-a-token",
      method: "POST",
      body: { name: family.name }
    });

    expect(createFamily.status).toBe(201);
    await expect(createFamily.json()).resolves.toMatchObject({ family });

    state.selectResults.push([{ id: "membership-a" }]);
    state.insertResults.push([child]);
    const createChild = await request(`/api/v1/families/${familyId}/children`, {
      token: "parent-a-token",
      method: "POST",
      body: { displayName: child.displayName }
    });

    expect(createChild.status).toBe(201);
    await expect(createChild.json()).resolves.toMatchObject({ child });

    state.selectResults.push([{ id: "membership-a" }], [child]);
    const listChildren = await request(`/api/v1/families/${familyId}/children`, {
      token: "parent-a-token"
    });

    expect(listChildren.status).toBe(200);
    await expect(listChildren.json()).resolves.toMatchObject({ children: [child] });
  });

  it("does not return another parent's family or children", async () => {
    state.selectResults.push([], [{ id: childId, displayName: "Private child" }]);

    const response = await request(`/api/v1/families/${familyId}/children`, {
      token: "parent-b-token"
    });

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      error: "FAMILY_NOT_FOUND"
    });
    expect(state.selectResults).toHaveLength(1);
  });

  it("creates and reads parental-control settings only for a member's child", async () => {
    const savedSettings = { childId, ...settings };
    state.selectResults.push([{ childId }]);
    state.insertResults.push([{ settings: savedSettings }]);

    const update = await request(`/api/v1/parental-controls/children/${childId}`, {
      token: "parent-a-token",
      method: "PUT",
      body: settings
    });

    expect(update.status).toBe(200);
    await expect(update.json()).resolves.toMatchObject({ settings: savedSettings });

    state.selectResults.push([{ childId }], [{ settings: savedSettings }]);
    const read = await request(`/api/v1/parental-controls/children/${childId}`, {
      token: "parent-a-token"
    });

    expect(read.status).toBe(200);
    await expect(read.json()).resolves.toMatchObject({ settings: savedSettings });
  });

  it("returns not found when a parent requests another family's child controls", async () => {
    state.selectResults.push([]);

    const response = await request(`/api/v1/parental-controls/children/${childId}`, {
      token: "parent-b-token"
    });

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({ error: "CHILD_NOT_FOUND" });
  });

  it("validates family and parental-control input", async () => {
    const invalidFamily = await request("/api/v1/families", {
      token: "parent-a-token",
      method: "POST",
      body: { name: " " }
    });
    const invalidSettings = await request(`/api/v1/parental-controls/children/${childId}`, {
      token: "parent-a-token",
      method: "PUT",
      body: { ...settings, dailyScreenTimeLimitMinutes: 1441 }
    });

    expect(invalidFamily.status).toBe(400);
    expect(invalidSettings.status).toBe(400);
  });
});
