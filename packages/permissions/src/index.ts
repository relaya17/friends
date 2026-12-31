import type { Identity, UserRole } from "@friends/identity";

export type Permission =
  | "content:read"
  | "content:publish"
  | "profile:read"
  | "profile:manage"
  | "billing:read"
  | "billing:manage"
  | "system:manage";

const rolePermissions: Readonly<Record<UserRole, readonly Permission[]>> = {
  parent: ["content:read", "profile:read", "profile:manage", "billing:read"],
  admin: [
    "content:read", "content:publish", "profile:read", "profile:manage",
    "billing:read", "billing:manage", "system:manage"
  ],
  service: ["content:read"]
};

export interface AuthorizationDecision {
  readonly allowed: boolean;
  readonly reason: "GRANTED" | "IDENTITY_INACTIVE" | "PERMISSION_DENIED";
}

export function authorize(
  identity: Identity,
  permission: Permission
): AuthorizationDecision {
  if (identity.status !== "active") {
    return { allowed: false, reason: "IDENTITY_INACTIVE" };
  }

  const allowed = identity.roles.some((role) =>
    rolePermissions[role].includes(permission)
  );

  return allowed
    ? { allowed: true, reason: "GRANTED" }
    : { allowed: false, reason: "PERMISSION_DENIED" };
}

export function listPermissions(
  identity: Identity
): readonly Permission[] {
  if (identity.status !== "active") {
    return [];
  }

  return [...new Set(
    identity.roles.flatMap((role) => rolePermissions[role])
  )];
}