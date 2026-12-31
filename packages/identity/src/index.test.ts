import { describe, expect, it } from "vitest";
import {
  createIdentity,
  createUserId,
  hasRole,
  isActiveIdentity
} from "./index.js";

describe("Identity", () => {
  it("creates normalized user IDs", () => {
    expect(createUserId(" user_123 ")).toBe("user_123");
  });

  it("rejects invalid user IDs", () => {
    expect(() => createUserId("ab")).toThrow();
    expect(() => createUserId("bad user")).toThrow();
  });

  it("creates identities without duplicate roles", () => {
    const identity = createIdentity(createUserId("user_123"), [
      "parent", "parent", "admin"
    ]);

    expect(identity.roles).toEqual(["parent", "admin"]);
    expect(identity.status).toBe("active");
  });

  it("checks account status", () => {
    const identity = createIdentity(createUserId("user_123"), ["parent"]);
    expect(isActiveIdentity(identity)).toBe(true);
    expect(isActiveIdentity({ ...identity, status: "suspended" })).toBe(false);
  });

  it("checks roles", () => {
    const identity = createIdentity(createUserId("user_123"), ["parent"]);
    expect(hasRole(identity, "parent")).toBe(true);
    expect(hasRole(identity, "admin")).toBe(false);
  });
});