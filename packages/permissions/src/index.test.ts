import { describe, expect, it } from "vitest";
import { authorize, listPermissions } from "./index.js";
import { createIdentity, createUserId } from "@friends/identity";

describe("Permissions", () => {
  it("allows parents to read content", () => {
    const identity = createIdentity(createUserId("parent_1"), ["parent"]);
    expect(authorize(identity, "content:read").allowed).toBe(true);
  });

  it("does not allow parents to publish content", () => {
    const identity = createIdentity(createUserId("parent_1"), ["parent"]);
    expect(authorize(identity, "content:publish").allowed).toBe(false);
  });

  it("allows admins to manage the system", () => {
    const identity = createIdentity(createUserId("admin_1"), ["admin"]);
    expect(authorize(identity, "system:manage").allowed).toBe(true);
  });

  it("denies inactive identities", () => {
    const identity = {
      ...createIdentity(createUserId("parent_1"), ["parent"]),
      status: "suspended" as const
    };

    expect(authorize(identity, "content:read").reason).toBe("IDENTITY_INACTIVE");
    expect(listPermissions(identity)).toEqual([]);
  });

  it("returns unique permissions for multiple roles", () => {
    const identity = createIdentity(createUserId("admin_1"), ["admin", "parent"]);
    const permissions = listPermissions(identity);

    expect(new Set(permissions).size).toBe(permissions.length);
    expect(permissions).toContain("billing:manage");
  });
});