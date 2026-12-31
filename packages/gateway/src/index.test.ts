import { describe, expect, it } from "vitest";
import { GatewayRouter } from "./index.js";
import { createIdentity, createUserId } from "@friends/identity";

const parent = createIdentity(createUserId("parent_1"), ["parent"]);
const admin = createIdentity(createUserId("admin_1"), ["admin"]);

describe("Gateway router", () => {
  it("dispatches public routes", async () => {
    const router = new GatewayRouter();
    router.register({
      method: "GET",
      path: "/health",
      access: "public",
      handler: () => ({ statusCode: 200, body: { status: "ok" } })
    });

    const response = await router.dispatch({
      method: "GET",
      path: "/health",
      identity: null
    });

    expect(response.statusCode).toBe(200);
  });

  it("rejects unauthenticated access", async () => {
    const router = new GatewayRouter();
    router.register({
      method: "GET",
      path: "/profile",
      access: "authenticated",
      handler: () => ({ statusCode: 200, body: {} })
    });

    const response = await router.dispatch({
      method: "GET",
      path: "/profile",
      identity: null
    });

    expect(response.statusCode).toBe(401);
  });

  it("checks permissions before calling handlers", async () => {
    const router = new GatewayRouter();
    router.register({
      method: "POST",
      path: "/publish",
      access: "permission",
      permission: "content:publish",
      handler: () => ({ statusCode: 201, body: { published: true } })
    });

    const denied = await router.dispatch({
      method: "POST",
      path: "/publish",
      identity: parent
    });

    const allowed = await router.dispatch({
      method: "POST",
      path: "/publish",
      identity: admin
    });

    expect(denied.statusCode).toBe(403);
    expect(allowed.statusCode).toBe(201);
  });

  it("returns 404 for unknown routes", async () => {
    const router = new GatewayRouter();
    const response = await router.dispatch({
      method: "GET",
      path: "/missing",
      identity: null
    });

    expect(response.statusCode).toBe(404);
  });

  it("rejects duplicate routes", () => {
    const router = new GatewayRouter();
    const route = {
      method: "GET" as const,
      path: "/health",
      access: "public" as const,
      handler: () => ({ statusCode: 200, body: {} })
    };

    router.register(route);
    expect(() => router.register(route)).toThrow("Duplicate route");
  });

  it("rejects permission routes without a permission", () => {
    const router = new GatewayRouter();

    expect(() => router.register({
      method: "GET",
      path: "/private",
      access: "permission",
      handler: () => ({ statusCode: 200, body: {} })
    })).toThrow("Permission routes must declare a permission");
  });
});