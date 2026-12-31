export type UserId = string & { readonly __brand: "UserId" };
export type UserRole = "parent" | "admin" | "service";
export type AccountStatus = "active" | "suspended" | "deleted";

export interface Identity {
  readonly userId: UserId;
  readonly roles: readonly UserRole[];
  readonly status: AccountStatus;
}

export interface IdentityProfile {
  readonly userId: UserId;
  readonly displayName: string;
  readonly locale: string;
}

export function createUserId(value: string): UserId {
  const normalized = value.trim();

  if (normalized.length < 3 || normalized.length > 128) {
    throw new Error("User ID must contain between 3 and 128 characters");
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(normalized)) {
    throw new Error("User ID contains invalid characters");
  }

  return normalized as UserId;
}

export function createIdentity(
  userId: UserId,
  roles: readonly UserRole[]
): Identity {
  const uniqueRoles = [...new Set(roles)];

  return {
    userId,
    roles: uniqueRoles,
    status: "active"
  };
}

export function isActiveIdentity(identity: Identity): boolean {
  return identity.status === "active";
}

export function hasRole(
  identity: Identity,
  role: UserRole
): boolean {
  return identity.roles.includes(role);
}