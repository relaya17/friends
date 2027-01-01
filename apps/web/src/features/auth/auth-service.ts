import type { User } from "firebase/auth";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function syncWithServer(
  user: Pick<User, "getIdToken"> | null,
  signOutUser: () => Promise<void>,
  fetcher: typeof fetch = fetch
): Promise<void> {
  if (!user) {
    throw new Error("AUTHENTICATION_REQUIRED");
  }

  const token = await user.getIdToken();
  const response = await fetcher("/api/v1/auth/me", {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (response.ok) {
    return;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  await signOutUser();

  if (response.status === 403) {
    throw new Error("ACCOUNT_NOT_ACTIVE");
  }

  if (response.status === 409) {
    throw new Error("EMAIL_ALREADY_IN_USE");
  }

  const code = isRecord(payload) && typeof payload.error === "string"
    ? payload.error
    : "SERVER_AUTH_FAILED";
  throw new Error(code);
}
